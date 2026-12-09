/* eslint-disable import/extensions, import/no-absolute-path */
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";
import { DynamoDBStreamHandler } from "aws-lambda";

const ddbDocClient = createDDbDocClient();
// Ran out of time
export const handler: DynamoDBStreamHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  const dynamodbFormatRecord = event.Records[0];
  const dynamodbFormatItem = dynamodbFormatRecord.dynamodb?.NewImage
  const order = unmarshall(dynamodbFormatItem as any) as Order;
  await ddbDocClient.send(
    new UpdateCommand({
      TableName: process.env.TABLE_NAME,
      Key: {
        id: order.detail.eventId
      },
      UpdateExpression: "SET #attr = :value",
      ExpressionAttributeNames: {
        "#attr": "ticketsSold",
      },
      ExpressionAttributeValues: {
        ":value": 1
      },
    }),
  );
};
