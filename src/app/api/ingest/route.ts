import { NextResponse } from 'next/server';
import { dynamo } from '@/lib/db/dynamo';
import { PutCommand } from '@aws-sdk/lib-dynamodb';

// The DynamoDB table name
const DYNAMO_TABLE_NAME = process.env.DYNAMO_EVENTS_TABLE || 'AuraicSentinelEvents';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate basic fields
    const { title, location, severity, description } = body;
    
    if (!title || !location || !severity) {
      return NextResponse.json(
        { error: 'Missing required fields: title, location, severity' },
        { status: 400 }
      );
    }

    const eventId = `evt-${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();

    // Construct the DynamoDB PutCommand
    // Single-table design: Partition Key is 'EVENT#GLOBAL'
    // Sort Key is the chronological timestamp.
    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: {
        PK: 'EVENT#GLOBAL',
        SK: `TS#${timestamp}`,
        id: eventId,
        title,
        location,
        severity: severity.toLowerCase(),
        description: description || '',
        ingestedAt: timestamp,
        status: 'UNPROCESSED'
      },
    });

    // Send to DynamoDB
    await dynamo.send(command);

    return NextResponse.json({
      message: 'Event successfully ingested to DynamoDB.',
      event: {
        id: eventId,
        title,
        status: 'UNPROCESSED'
      }
    }, { status: 201 });

  } catch (error: any) {
    console.error('DynamoDB Ingestion Error:', error);
    
    // [HACKATHON FALLBACK] If AWS credentials or the physical table aren't provisioned yet,
    // we return a mocked success so the UI doesn't break during demos/recording.
    if (error.name === 'CredentialsProviderError' || error.name === 'ResourceNotFoundException') {
      return NextResponse.json({
        message: '[MOCK MODE] Event accepted. (AWS Credentials or Table missing).',
        mock: true,
        body: await request.json().catch(() => ({}))
      }, { status: 201 });
    }

    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
