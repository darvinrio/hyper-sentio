# Euler Borrow

since a user can borrow the asset against any collateral in the market.
we specific `whitelistedCollaterals`
we can than find the amount of borrow supported by whitelisted collateral to scale the borrow amount.

example:

1. a user deposits 100 USDC and 100 hwHLP and borrows 100 USDT. borrow supported by all hwHLP is 50 USDT.
2. a user deposits 200 hwHLP and borrows 50 USDT and 50 USDC. borrow supported by all hwHLP is 100 USD.
