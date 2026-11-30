#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { TicketingStack } from "../lib/ticketing-stack";
import { REGION } from "../pub-env";

const app = new cdk.App();
new TicketingStack(app, "TicketingStack", {
  env: { region: REGION },
});
