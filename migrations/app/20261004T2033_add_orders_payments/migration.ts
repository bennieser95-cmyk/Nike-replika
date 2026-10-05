#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d51d9e58a6f97930c69db7f71a9a4e9c6a5c73475f97d704f32bb84f4adad829/contract';
import endContract from '../../snapshots/d51d9e58a6f97930c69db7f71a9a4e9c6a5c73475f97d704f32bb84f4adad829/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d555ba8f6573d44f26bec347484cd9e5bda31f6531d92c2889ad8f9db19b1d7f/contract';
import startContract from '../../snapshots/d555ba8f6573d44f26bec347484cd9e5bda31f6531d92c2889ad8f9db19b1d7f/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'order_items',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('orderId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('productId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stripeLineItemId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('subtotalInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('totalInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('unitPriceInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'order_item_amounts_nonnegative_62d68196',
            '"unitPriceInCents" >= 0 AND "subtotalInCents" >= 0 AND "totalInCents" >= 0',
          ),
          checkExpression('order_item_quantity_positive_4402679f', 'quantity > 0'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'orders',
        columns: [
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('currency', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('discountInCents', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shippingCity', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingCountry', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingInCents', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('shippingLine1', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingLine2', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingPostalCode', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shippingState', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('subtotalInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('taxInCents', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('totalInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('userId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'orders_status_check_701001d1',
            "\"status\" IN ('pending', 'paid', 'failed', 'refunded')",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'payments',
        columns: [
          col('amountReceivedInCents', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('amountRefundedInCents', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('amountTotalInCents', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('currency', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('livemode', 'bool', { notNull: true, codecRef: { codecId: 'pg/bool@1' } }),
          col('orderId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('paidAt', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-string@1' } }),
          col('revision', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('stripeBalanceTransactionId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stripeChargeId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stripeCustomerId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stripePaymentIntentId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stripeSessionId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('stripeStatus', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'payment_amounts_valid_760554da',
            '"amountTotalInCents" >= 0 AND "amountReceivedInCents" >= 0 AND "amountRefundedInCents" >= 0 AND "amountRefundedInCents" <= "amountReceivedInCents"',
          ),
          checkExpression(
            'payments_status_check_701001d1',
            "\"status\" IN ('pending', 'paid', 'failed', 'refunded')",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'webhook_events',
        columns: [
          col('eventType', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('occurredAt', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('processedAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('provider', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('subjectId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('clerkUpdatedAt', 'timestamptz', {
          codecRef: { codecId: 'pg/timestamptz-string@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('firstName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('imageUrl', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'users',
        column: col('lastName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'users', column: 'email' }),
      this.addUnique({
        schema: 'public',
        table: 'order_items',
        constraint: 'order_items_orderId_stripeLineItemId_key',
        columns: ['orderId', 'stripeLineItemId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_orderId_key',
        columns: ['orderId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_stripeSessionId_key',
        columns: ['stripeSessionId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_stripePaymentIntentId_key',
        columns: ['stripePaymentIntentId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'payments',
        constraint: 'payments_stripeChargeId_key',
        columns: ['stripeChargeId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'order_items',
        index: 'order_items_orderId_idx_d284871b',
        columns: ['orderId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_status_createdAt_idx_58610442',
        columns: ['status', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'orders',
        index: 'orders_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'webhook_events',
        index: 'webhook_events_provider_subjectId_eventType_idx_5a40667d',
        columns: ['provider', 'subjectId', 'eventType'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'order_items',
        foreignKey: {
          name: 'order_items_orderId_fkey',
          columns: ['orderId'],
          references: { schema: 'public', table: 'orders', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'orders',
        foreignKey: {
          name: 'orders_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'payments',
        foreignKey: {
          name: 'payments_orderId_fkey',
          columns: ['orderId'],
          references: { schema: 'public', table: 'orders', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
