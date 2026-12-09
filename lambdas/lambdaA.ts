/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event } from "../shared/types";
import { createDDbDocClient } from "../shared/db";
import { SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";

const ddbDocClient = createDDbDocClient();
const sqsClient = new SQSClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  const message = JSON.parse(event.Records[0].Sns.Message);
  const attributes = event.Records[0].Sns.MessageAttributes;

  const eventItem = {
    ...(message as Event),
    venueType: attributes.venue_type.Value,
    eventType: attributes.event_type.Value,
  } as DBEventItem;

  if (eventItem.eventType === "Sport" && eventItem.venueType === "Theatre") {
    const command = new SendMessageCommand({
      QueueUrl: process.env.FAILED_EVENTS_QUEUE,
      MessageBody: JSON.stringify(message),
      MessageAttributes: {
        venue_type: {
          DataType: "String",
          StringValue: "Theatre",
        },
        event_type: {
          DataType: "String",
          StringValue: "Concert",
        },
      },
    });
    await sqsClient.send(command);
    throw new Error("A sport event cannot be held in a theatre");
  }

  await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: {
        ...eventItem,
        ticketsSold: 0,
      },
    }),
  );
};
