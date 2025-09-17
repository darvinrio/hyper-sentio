# MIDAS Vault

how to find oracle address:

- find deposit vault from deposit transaction - logs a `DepositInstant` event
- find `mTokenDataFeed` - function call
- find `aggregator` - function call
- check the `description` of the `aggregator` contract

or checkout - [mtoken_feeds_999](https://dune.com/queries/5791956)
