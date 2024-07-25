-- CreateTable
CREATE TABLE "user_recommendation_filters" (
    "id" VARCHAR NOT NULL,
    "user_id" VARCHAR NOT NULL,
    "age_range" VARCHAR,
    "height_range" VARCHAR,
    "weight_range" VARCHAR,
    "marital_status" VARCHAR,
    "num_children" INTEGER,
    "state_of_origin" VARCHAR,
    "personality_traits" VARCHAR[],
    "hair_color" VARCHAR,
    "eye_color" VARCHAR,
    "genotype" VARCHAR,
    "body_type" VARCHAR,
    "skin_tone" VARCHAR,
    "must_speak" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "user_recommendation_filters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_recommendation_filters_user_id_key" ON "user_recommendation_filters"("user_id");

-- AddForeignKey
ALTER TABLE "user_recommendation_filters" ADD CONSTRAINT "user_recommendation_filters_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
