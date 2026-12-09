/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { createDDbDocClient } from "../shared/db";
import { Order } from "../shared/types";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));
  for (const record of event.Records) {
    const body = JSON.parse(record.body);
    const order = JSON.parse(body.Message) as Order;
    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.ORDERS_TABLE_NAME,
        Item: {
          ...order,
          timeStamp: new Date().toString(),
        },
      }),
    );
  }
};
