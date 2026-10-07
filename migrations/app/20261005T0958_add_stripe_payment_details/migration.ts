#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d10809182e02747806919548a92bf6ba79a8d5ce9e83806c7ca15456602a0f26/contract';
import endContract from '../../snapshots/d10809182e02747806919548a92bf6ba79a8d5ce9e83806c7ca15456602a0f26/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d51d9e58a6f97930c69db7f71a9a4e9c6a5c73475f97d704f32bb84f4adad829/contract';
import startContract from '../../snapshots/d51d9e58a6f97930c69db7f71a9a4e9c6a5c73475f97d704f32bb84f4adad829/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customerName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customerPhone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('balanceCurrency', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('cardBrand', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('cardLast4', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('failureCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('failureMessage', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('feeInCents', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('netInCents', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('paymentMethodType', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('receiptNumber', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'payments',
        column: col('receiptUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
