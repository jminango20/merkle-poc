# Merkle Tree PoC - Simpe Registry

## **Objetivo**

Demonstrar como usar **Merkle Trees** para otimizar o armazenamento de `dataHashes` em um contrato chamado `SimpleRegistry`, reduzindo drasticamente o consumo de gas.

## **O que é demonstrado**

1. **Geração de Merkle Tree** off-chain a partir de documentos/hashes.
2. **Armazenamento eficiente** da Merkle Root no contrato (32 bytes vs N × 32 bytes).
3. **Verificação on-chain** de inclusão de hashes usando Merkle Proofs.
4. **Economia de gas** em operações de armazenamento e leitura.

## **Estrutura do Projeto**

```
merkle-poc/
├── contracts/
│   └── SimpleRegistry.sol         # Contrato com Merkle Root
├── test/
│   └── merkle-poc.test.ts         # Testes automatizados
├── scripts/
│   └── generate-merkle-tree.ts    # Gera Merkle Tree off-chain
├── hardhat.config.ts              # Configuração do Hardhat
└── package.json                   # Dependências do projeto
```

## **Como Usar**

### 1. **Instalar Dependências**

```bash
npm install
```

### 2. **Compilar Contratos**

```bash
npm run compile
```

### 3. **Gerar Merkle Tree de Exemplo**

```bash
npm run merkle:generate
```

**Output esperado:**
```
Gerando Merkle Tree para PoC...

    Resultados da Merkle Tree:
Merkle Root: 0xabcdef...
Documento 1: documento1.pdf
Hash do Documento 1: 0x1111...
Proof para Documento 1: ["0x2222...", "0x3333..."]
Verificação: true
```

### 4. **Rodar Testes**

```bash
npm run test
```

**Teste inclui:**
- Criação de asset com Merkle Root
- Verificação de hash válido (deve retornar `true`)
- Verificação de hash inválido (deve retornar `false`)

## **Como Funciona**

### **No Contrato Solidity:**
```solidity
struct Asset {
    bytes32 assetId;
    address owner;
    uint256 amount;
    bytes32 dataHashesRoot;  // ✅ Merkle Root (32 bytes)
    uint256 createdAt;
}

function verifyDataHash(
    bytes32 assetId, 
    bytes32 dataHash, 
    bytes32[] calldata proof
) public view returns (bool) {
    // Verifica se hash faz parte do conjunto original
    return MerkleProof.verify(proof, assets[assetId].dataHashesRoot, dataHash);
}
```

### **Off-chain (JavaScript):**
```javascript
// Gerar hashes dos documentos
const leaves = documents.map(doc => keccak256(toUtf8Bytes(doc)));

// Criar Merkle Tree
const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });

// Obter root e proof
const root = tree.getHexRoot();
const proof = tree.getHexProof(leaves[0]);
```

## **Tecnologias Utilizadas**

- **Hardhat**: Framework de desenvolvimento Ethereum
- **Solidity 0.8.28**: Linguagem dos contratos
- **OpenZeppelin**: `MerkleProof` library
- **MerkleTree.js**: Geração off-chain de árvores
- **TypeScript**: Testes e scripts

## 📚 **Documentação de Referência**

- [Merkle Tree na Wikipedia](https://en.wikipedia.org/wiki/Merkle_tree)
- [OpenZeppelin MerkleProof](https://docs.openzeppelin.com/contracts/4.x/api/utils#MerkleProof)
- [merkletreejs](https://github.com/merkletreejs/merkletreejs)