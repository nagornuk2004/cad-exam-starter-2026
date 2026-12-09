/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  const message = JSON.parse(event.Records[0].Sns.Message);
  const attributes = event.Records[0].Sns.MessageAttributes;

  const eventItem = {
    ...(message as Event),
    venueType: attributes.venue_type.Value,
    eventType: attributes.event_type.Value,
  } as DBEventItem;

  await ddbDocClient.send(
    new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: {
        ...eventItem,
      },
    }),
  );
};
