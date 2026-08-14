import { createRepository } from './base-repo'

export { transactionRepo } from './transaction-repo'
export { metaRepo } from './meta-repo'

export const walletRepo = createRepository('wallets')
export const cardRepo = createRepository('cards')
export const billRepo = createRepository('bills')
export const goalRepo = createRepository('goals')
export const subscriptionRepo = createRepository('subscriptions')
export const installmentRepo = createRepository('installments')
export const investmentRepo = createRepository('investments')
export const categoryRepo = createRepository('categories')
