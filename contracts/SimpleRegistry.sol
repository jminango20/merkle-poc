//SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract SimpleRegistry {

    struct Asset {
        bytes32 id;
        address owner;
        uint256 amount;
        bytes32 dataHashesRoot;
        uint256 createdAt;
    }

    mapping(bytes32 => Asset) public assets;

    event AssetCreated(bytes32 indexed assetId, address indexed owner, bytes32 dataHashesRoot);
    event DataHashVerified(bytes32 indexed assetId, bytes32 dataHash);

    error AssetAlreadyExists(bytes32 assetId);
    error AssetNotFound(bytes32 assetId);
    error InvalidProof();

    function createAsset(
        bytes32 assetId,
        address owner,
        uint256 amount,
        bytes32 dataHashesRoot
    ) external {

        if (assets[assetId].createdAt != 0) {
            revert AssetAlreadyExists(assetId);
        }

        assets[assetId] = Asset({
            id: assetId,
            owner: owner,
            amount: amount,
            dataHashesRoot: dataHashesRoot,
            createdAt: block.timestamp
        });
        emit AssetCreated(assetId, owner, dataHashesRoot);
    }

    function verifyDataHash(
        bytes32 assetId,
        bytes32 dataHashToVerify,
        bytes32[] memory proof
    ) external returns (bool) {

        if (assets[assetId].createdAt == 0) {
            revert AssetNotFound(assetId);
        }

        bytes32 rootHash = assets[assetId].dataHashesRoot;
        
        bool isValid = MerkleProof.verify(proof, dataHashToVerify, rootHash);
        if (isValid) {
            emit DataHashVerified(assetId, dataHashToVerify);
        }

        return isValid;
    }

    
    


}