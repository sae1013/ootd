export default () => ({
  port: parseInt(process.env.PORT ?? '8000', 10),
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    visionModel: process.env.OPENAI_VISION_MODEL ?? 'gpt-4o',
    textModel: process.env.OPENAI_TEXT_MODEL ?? 'gpt-4o-mini',
    imageModel: process.env.OPENAI_IMAGE_MODEL ?? 'gpt-image-1',
    // 출근룩 추천 시 LLM 큐레이션 사용 여부 (true|false). 기본 true.
    useCuration: process.env.OPENAI_USE_CURATION,
  },
  storage: {
    publicBaseUrl: process.env.STORAGE_PUBLIC_BASE_URL,
    s3: {
      endpoint: process.env.S3_ENDPOINT,
      bucket: process.env.S3_BUCKET,
      region: process.env.S3_REGION,
      accessKey: process.env.S3_ACCESS_KEY,
      secretKey: process.env.S3_SECRET_KEY,
    },
  },
});
