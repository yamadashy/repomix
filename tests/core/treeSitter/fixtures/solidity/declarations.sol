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
        uint256
            y;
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
    uint256 public constant LIMIT =
        1000 ether;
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

contract Limits {
    uint256
        public
        constant
        CAP =
            2000 ether;
}
