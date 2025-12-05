import { Schema, model, Document } from "mongoose";

export interface IAccountBalance extends Document {
  address: string;
  balanceEth: number;
  lastUpdated: Date;
}

const accountBalanceSchema = new Schema<IAccountBalance>({
  address: { type: String, required: true, unique: true },
  balanceEth: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now },
});

export const AccountBalance = model<IAccountBalance>(
  "AccountBalance",
  accountBalanceSchema
);
