# Serverless Deployment — Document Organizer

Deploy the React SPA to edge hosting (Vercel / CloudFront) and the Spring Boot API to **AWS Lambda + API Gateway** using the AWS Lambda Web Adapter (`Dockerfile.lambda`).

## Components
- `Dockerfile.lambda`: Packages the Spring Boot 3 JAR alongside `aws-lambda-adapter` (`AWS_LWA_READINESS_CHECK_PATH=/api/health`) with tiered compilation flags for fast cold starts.
- `template.yaml`: AWS SAM template defining an `HttpApi`, container `Lambda`, and encrypted `S3` bucket.
- `serverless.yml`: Serverless Framework v3 alternative manifest.
- `vercel.json`: Serverless edge SPA configuration proxying `/api/*` to the Lambda API Gateway URL.

## Deploy with AWS SAM

From the repository root:

```bash
sam build -t deployments/serverless/template.yaml
sam deploy --guided
```

## Production Persistence Note
In serverless environments, `/tmp` is ephemeral across cold starts. For durable production persistence, attach an **Amazon EFS** access point at `/mnt/efs` or configure `SPRING_DATASOURCE_URL` to connect to Amazon RDS / Aurora PostgreSQL.
