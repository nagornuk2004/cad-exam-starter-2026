import { SQSHandler } from "aws-lambda";


export const handler: SQSHandler = async (event) => {
  console.log("New sport events cannot be held in a theatre. Failed add-event messages:")
  for (const record of event.Records) {
    console.log(JSON.stringify(record));
  }
};
