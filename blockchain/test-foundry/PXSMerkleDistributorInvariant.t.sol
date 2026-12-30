// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../contracts/PXS.sol";
import "../contracts/PXSMerkleDistributor.sol";

/// @notice Property-oriented tests for Merkle claim accounting.
/// @dev Uses no third-party test framework; Foundry discovers test/testFuzz functions.
contract PXSMerkleDistributorInvariantTest {
    function _leaf(uint256 index, address account, uint256 amount)
        internal
        pure
        returns (bytes32)
    {
        return keccak256(bytes.concat(keccak256(abi.encode(index, account, amount))));
    }

    function _newDistributor(uint256 cap, uint256 leafAmount)
        internal
        returns (PXS token, PXSMerkleDistributor distributor)
    {
        token = new PXS(2_000 ether);
        bytes32 root = _leaf(0, address(this), leafAmount);
        distributor = new PXSMerkleDistributor(
            address(token),
            root,
            cap,
            address(0xBEEF),
            block.timestamp + 1 days
        );
        require(token.transfer(address(distributor), cap), "funding failed");
    }

    function testFuzzClaimAccounting(uint256 rawAmount) public {
        uint256 cap = 1_000 ether;
        uint256 amount = (rawAmount % cap) + 1;
        (PXS token, PXSMerkleDistributor distributor) = _newDistributor(cap, amount);
        bytes32[] memory proof = new bytes32[](0);

        distributor.claim(0, address(this), amount, proof);

        require(distributor.isClaimed(0), "claim bit not set");
        require(distributor.totalClaimed() == amount, "claimed total mismatch");
        require(distributor.totalClaimed() <= distributor.allocationCap(), "cap exceeded");
        require(token.balanceOf(address(this)) == 1_000 ether + amount, "recipient balance mismatch");
        require(token.balanceOf(address(distributor)) == cap - amount, "distributor balance mismatch");
    }

    function testFuzzClaimAboveCapAlwaysReverts(uint256 rawAmount) public {
        uint256 cap = 1_000 ether;
        uint256 amount = cap + (rawAmount % cap) + 1;
        (PXS token, PXSMerkleDistributor distributor) = _newDistributor(cap, amount);
        bytes32[] memory proof = new bytes32[](0);

        (bool success,) = address(distributor).call(
            abi.encodeCall(
                PXSMerkleDistributor.claim,
                (uint256(0), address(this), amount, proof)
            )
        );

        require(!success, "above-cap claim unexpectedly succeeded");
        require(!distributor.isClaimed(0), "failed claim marked claimed");
        require(distributor.totalClaimed() == 0, "failed claim changed accounting");
        require(token.balanceOf(address(distributor)) == cap, "failed claim moved funds");
    }
}
