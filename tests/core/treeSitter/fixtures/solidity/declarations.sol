pragma solidity
    ^0.8.20;
type Amount is
    uint256;
using Helpers for
    Amount;

library
    Helpers {
    struct
    Pair {
        uint256 x;
    }
    enum
    State {
        Ready,
        Busy
    }
    error Invalid(
        Amount value);
}

contract Wallet {
    uint256 public
        balance;
    constructor(
        uint256 initial) {
        balance = initial;
    }
    receive() external
        payable {
        balance += msg.value;
    }
    fallback(
        bytes calldata input) external returns (bytes memory) {
        return input;
    }
}
