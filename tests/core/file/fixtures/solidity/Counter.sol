pragma solidity ^0.8.0;
/// Tracks visits.
contract Counter {
    uint public visits; // starts at zero
    function visit() external { visits++; }
}
