import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'

export function createDynamoDBClient(): DynamoDBDocumentClient {
  const client = new DynamoDBClient({
    endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'fake-access-key',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'fake-secret-key',
    },
  })

  return DynamoDBDocumentClient.from(client)
}

export interface DynamoDBRepository {
  tableName: string
  get(key: Record<string, string>): Promise<Record<string, unknown> | null>
  put(item: Record<string, unknown>): Promise<void>
  delete(key: Record<string, string>): Promise<void>
  query(params: Record<string, unknown>): Promise<Record<string, unknown>[]>
  scan(): Promise<Record<string, unknown>[]>
}
