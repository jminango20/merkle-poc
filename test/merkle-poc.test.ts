import { expect } from "chai";
import { ethers } from "hardhat";
import { SimpleRegistry } from "../typechain-types";
import { MerkleTree } from "merkletreejs";
import { keccak256, toUtf8Bytes } from "ethers";

describe.only("Merkle Tree PoC", function () {
    let assetRegistry: SimpleRegistry;
    let owner: any;

    before(async function () {
        [owner] = await ethers.getSigners();
        
        // Deploy contrato
        const SimpleAssetRegistry = await ethers.getContractFactory("SimpleRegistry");
        assetRegistry = await SimpleAssetRegistry.deploy();
        await assetRegistry.waitForDeployment();
    });

    it("Should demonstrate Merkle Tree functionality", async function () {

        const documents = [
            "document1.pdf",
            "document2.pdf",
            "document3.pdf",
            "document4.pdf",
        ]

        //1. Gerar hashes e Merkle Tree off-chain
        const leaves = documents.map((doc) => keccak256(toUtf8Bytes(doc))); //Generate hash of each document
        const tree = new MerkleTree(leaves, keccak256, { sort: true }); //Generate Merkle tree
        const merkleRoot = tree.getHexRoot();

        console.log("Merkle Root gerada:", merkleRoot);

        //2. Criar asset with Merkle Root
        const assetId = ethers.id("ASSET_001");
        const amount = 100;

        await expect(assetRegistry.createAsset(
            assetId, 
            owner.address, 
            amount, 
            merkleRoot
        )).to.emit(assetRegistry, "AssetCreated")
        .withArgs(assetId, owner.address, merkleRoot);

        //3. Verificar se o hash do documento 1 pertence ao Merkle Tree
        const proof = tree.getHexProof(leaves[0]); // Prova para primeiro documento
        const isValid = await assetRegistry.verifyDataHash(assetId, leaves[0], proof);
        expect(isValid).to.be.true;

        //4. Verificar que hash inválido falha
        const invalidHash = keccak256(toUtf8Bytes("documento_invalido.pdf"));
        const isInvalid = await assetRegistry.verifyDataHash(assetId, invalidHash, proof);
        
        expect(isInvalid).to.be.false;
    });

});