export class BaseProcessor {
  protected async retryAsyncAction<T>(
    action: () => T | Promise<T>,
    maxRetries: number = 3,
    retryDelay: number = 5000,
    name?: string,
  ): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (maxRetries <= 0) {
        throw error;
      }

      console.log(
        `Retrying ${name || 'action'} in ${retryDelay / 1000} seconds...`,
      );
      return new Promise((resolve, reject) => {
        setTimeout(async () => {
          try {
            resolve(
              await this.retryAsyncAction(
                action,
                maxRetries - 1,
                retryDelay,
                name,
              ),
            );
          } catch (retryError) {
            console.log(
              `Retrying ${name || 'action'} failed: ${retryError.message}`,
            );
            reject(retryError);
          }
        }, retryDelay);
      });
    }
  }
}
