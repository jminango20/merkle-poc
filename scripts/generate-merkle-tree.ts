import {MerkleTree} from "merkletreejs";
import { keccak256, toUtf8Bytes } from "ethers";

async function generateMerkleTree() {
    console.log("Generating merkle tree");

    const documents = [
        "document1.pdf",
        "document2.pdf",
        "document3.pdf",
        "document4.pdf",
    ]

   //Generate hash of each document
    const leaves = documents.map((doc) => keccak256(toUtf8Bytes(doc)));

    //Generate Merkle tree
    const tree = new MerkleTree(leaves, keccak256, { sort: true });

    //Generate root hash
    const rootHash = tree.getHexRoot();

    const proofForDoc1 = tree.getHexProof(leaves[0]); //Proof for first document

    console.log("\n Resultados da Merkle Tree:");
    console.log("Merkle Root:", rootHash);
    console.log("Documento 1:", documents[0]);
    console.log("Hash do Documento 1:", leaves[0]);
    console.log("Proof para Documento 1:", proofForDoc1);
    console.log("Verificação:", tree.verify(proofForDoc1, leaves[0], rootHash));

    //Generate test data
    const testData = {
        assetId: "0x1234567890123456789012345678901234567890123456789012345678901234",
        amount: 100,
        merkleRoot: rootHash,
        documents: documents.map((doc, index) => ({
            name: doc,
            hash: leaves[index],
            proof: tree.getHexProof(leaves[index])
        }))
    };

    console.log("\n Dados para teste:");
    console.log(JSON.stringify(testData, null, 2));
    
    
}

generateMerkleTree().catch(console.error);