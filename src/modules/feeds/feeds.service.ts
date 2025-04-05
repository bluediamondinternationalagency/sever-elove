import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { QuestionState, Role } from '@prisma/client';
import { AdminsService } from '../admins/admins.service';
import { BaseService } from '../core/base.service';
import {
  NotificationsService,
  NotificationType,
} from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  AnswerDto,
  EditAnswerDto,
  EditQuestionDto,
  QuestionDto,
} from './feeds.dto';

@Injectable()
export class FeedsService extends BaseService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly adminsService: AdminsService,
    private readonly notificationsService: NotificationsService,
  ) {
    super();
  }

  async getFeed({
    userId,
    role,
    page,
    limit,
  }: {
    userId: string;
    role: Role;
    page: number;
    limit: number;
  }) {
    // Get blocked users first
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        blockedUsers: true,
        blockedBy: true,
      },
    });

    const blockedUserIds = [
      ...user.blockedUsers.map((b) => b.id),
      ...user.blockedBy.map((b) => b.id),
    ];

    const questions = await this.prismaService.question.findMany({
      where: {
        state: {
          not: QuestionState.REJECTED,
        },
        authorId: {
          notIn: blockedUserIds, // Exclude questions from blocked users
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            answers: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            materialPoints: true,
          },
        },
      },
    });

    // Filter and sort the questions
    const sortedQuestions = questions
      .filter((question) => {
        // Keep the current user's questions and approved questions from other users or keep all questions for admins
        return (
          role !== Role.USER ||
          question.authorId === userId ||
          question.state === QuestionState.APPROVED
        );
      })
      .sort((a, b) => {
        if (a.authorId === userId && b.authorId !== userId) {
          // Current user's questions come before other users' questions
          return -1;
        }
        if (a.authorId !== userId && b.authorId === userId) {
          // Other users' questions come after current user's questions
          return 1;
        }
        if (a.authorId === userId && b.authorId === userId) {
          // For current user's questions, records in review/submitted come first
          if (
            a.state === QuestionState.UNDER_REVIEW &&
            b.state !== QuestionState.UNDER_REVIEW
          ) {
            return -1;
          }
          if (
            a.state !== QuestionState.UNDER_REVIEW &&
            b.state === QuestionState.UNDER_REVIEW
          ) {
            return 1;
          }
        }

        // Fallback to sorting by creation date in descending order
        return b.createdAt.getTime() - a.createdAt.getTime();
      });

    // Implement pagination
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedQuestions = sortedQuestions.slice(startIndex, endIndex);

    return {
      questions: paginatedQuestions,
      meta: this.getPagination(
        paginatedQuestions.length,
        questions.length,
        page,
        limit,
      ),
    };
  }

  async getQuestionById(id: string) {
    return this.prismaService.question.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            answers: true,
          },
        },
        author: {
          select: {
            id: true,
            name: true,
            basicDetails: true,
            materialPoints: true,
          },
        },
      },
    });
  }

  async getQuestionsByUserId(userId: string, page: number, limit: number) {
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        questions: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                answers: true,
              },
            },
            author: {
              select: {
                id: true,
                name: true,
                basicDetails: true,
                materialPoints: true,
              },
            },
          },
        },
        _count: {
          select: {
            questions: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found');

    return {
      questions: user.questions,
      meta: this.getPagination(
        user.questions.length,
        user._count.questions,
        page,
        limit,
      ),
    };
  }

  async getAnswerById(id: string) {
    return this.prismaService.answer.findUnique({
      where: { id },
    });
  }

  async getAnswersByQuestionId(
    userId: string,
    questionId: string,
    page: number,
    limit: number,
  ) {
    // Get blocked users first
    const user = await this.prismaService.user.findUnique({
      where: { id: userId },
      include: {
        blockedUsers: true,
        blockedBy: true,
      },
    });

    let blockedUserIds = [];

    // User may be undefined if it's an admin
    if (user) {
      blockedUserIds = [
        ...user.blockedUsers.map((b) => b.id),
        ...user.blockedBy.map((b) => b.id),
      ];
    }

    const question = await this.prismaService.question.findUnique({
      where: { id: questionId },
      include: {
        answers: {
          where: {
            authorId: {
              notIn: blockedUserIds, // Exclude answers from blocked users
            },
          },
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                basicDetails: true,
                materialPoints: true,
              },
            },
          },
          skip: (page - 1) * limit,
          take: limit,
        },
        _count: {
          select: {
            answers: true,
          },
        },
      },
    });
    if (!question) throw new NotFoundException('Question not found');

    return {
      answers: question.answers,
      meta: this.getPagination(
        question.answers.length,
        question._count.answers,
        page,
        limit,
      ),
    };
  }

  async createQuestion(dto: QuestionDto, admin?: boolean) {
    return this.prismaService.question.create({
      data: {
        ...dto,
        userId: admin ? undefined : dto.authorId,
        authorId: dto.authorId,
        state: admin ? QuestionState.APPROVED : QuestionState.SUBMITTED,
        postedByAdmin: admin,
      },
    });
  }

  async createAnswer(dto: AnswerDto) {
    const question = await this.prismaService.question.findUnique({
      where: { id: dto.questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    return this.prismaService.answer.create({
      data: dto,
    });
  }

  async editQuestion(dto: EditQuestionDto) {
    const question = await this.prismaService.question.findUnique({
      where: { id: dto.questionId },
    });
    if (!question) throw new NotFoundException('Question not found');

    if (question.authorId !== dto.authorId) {
      if (
        !question.postedByAdmin ||
        !(await this.adminsService.getAdminById(dto.authorId))
      ) {
        throw new NotFoundException(
          'You do not have permission to edit this question',
        );
      }
    }

    if (question.content === dto.content) return question;

    return this.prismaService.question.update({
      where: { id: dto.questionId },
      data: { content: dto.content },
    });
  }

  async editAnswer(dto: EditAnswerDto) {
    const answer = await this.prismaService.answer.findUnique({
      where: { id: dto.answerId },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    if (answer.authorId !== dto.authorId)
      throw new NotFoundException(
        'You do not have permission to edit this answer',
      );

    if (answer.content === dto.content) return answer;

    return this.prismaService.answer.update({
      where: { id: dto.answerId },
      data: { content: dto.content },
    });
  }

  async deleteQuestion(id: string, userId: string) {
    const question = await this.prismaService.question.findUnique({
      where: { id },
    });
    if (!question) throw new NotFoundException('Question not found');

    if (question.authorId !== userId) {
      if (!(await this.adminsService.getAdminById(userId))) {
        throw new NotFoundException(
          'You do not have permission to delete this question',
        );
      }
    }

    await this.prismaService.question.delete({ where: { id } });
  }

  async deleteAnswer(id: string, userId: string) {
    const answer = await this.prismaService.answer.findUnique({
      where: { id },
    });
    if (!answer) throw new NotFoundException('Answer not found');

    if (answer.authorId !== userId) {
      if (!(await this.adminsService.getAdminById(userId))) {
        throw new NotFoundException(
          'You do not have permission to delete this answer',
        );
      }
    }

    await this.prismaService.answer.delete({ where: { id } });
  }

  async reviewQuestion(id: string, adminId: string) {
    let question = await this.prismaService.question.findUnique({
      where: { id },
    });
    if (!question) throw new NotFoundException('Question not found');

    if (question.state === QuestionState.UNDER_REVIEW)
      throw new BadRequestException('Question already under review');
    if (question.state !== QuestionState.SUBMITTED)
      throw new BadRequestException(
        `Cannot review question in ${question.state.toLowerCase()} state`,
      );

    question = await this.prismaService.question.update({
      where: { id },
      data: {
        state: QuestionState.UNDER_REVIEW,
        reviewerId: adminId,
      },
    });

    await this.notificationsService.sendNotification({
      title: 'Question under review',
      body: `Your question is under review.`,
      type: NotificationType.QUESTION_UNDER_REVIEW,
      data: { question },
      recipientId: question.authorId,
    });

    return question;
  }

  async approveQuestion(id: string, adminId: string) {
    const question = await this.prismaService.question.findUnique({
      where: { id },
      include: { reviewer: true },
    });
    if (!question) throw new NotFoundException('Question not found');

    if (
      question.state === QuestionState.APPROVED ||
      question.state === QuestionState.REJECTED
    )
      throw new BadRequestException(
        `Question already ${question.state.toLowerCase()}`,
      );

    if (question.reviewerId && question.reviewerId !== adminId)
      throw new BadRequestException(
        `Question is under review by ${question.reviewer.name}`,
      );

    const updatedQuestion = await this.prismaService.question.update({
      where: { id },
      data: {
        state: QuestionState.APPROVED,
        reviewerId: adminId,
      },
    });
    await this.notificationsService.sendNotification({
      title: 'Question approved',
      body: `Your question has been approved!.`,
      type: NotificationType.QUESTION_APPROVED,
      data: { question },
      recipientId: question.authorId,
    });

    return updatedQuestion;
  }

  async rejectQuestion(id: string, adminId: string) {
    const question = await this.prismaService.question.findUnique({
      where: { id },
      include: { reviewer: true },
    });
    if (!question) throw new NotFoundException('Question not found');

    if (
      question.state === QuestionState.APPROVED ||
      question.state === QuestionState.REJECTED
    )
      throw new BadRequestException(
        `Question already ${question.state.toLowerCase()}`,
      );

    if (question.reviewerId && question.reviewerId !== adminId)
      throw new BadRequestException(
        `Question is under review by ${question.reviewer.name}`,
      );

    const updatedQuestion = await this.prismaService.question.update({
      where: { id },
      data: {
        state: QuestionState.REJECTED,
        reviewerId: adminId,
      },
    });
    await this.notificationsService.sendNotification({
      title: 'Question rejected',
      body: `Your question was rejected by moderation for not conforming to our guidelines.`,
      type: NotificationType.QUESTION_REJECTED,
      data: { question },
      recipientId: question.authorId,
    });

    return updatedQuestion;
  }
}
