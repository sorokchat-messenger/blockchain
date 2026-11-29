import type { IHashing } from "@sorokchat-messenger/cryptography-abstractions";

export type SerializedBlock<T> = {
    data: T;
    hash: string;
    previousHash: string | null
}

export class Block<T> {
    private readonly _data: T;
    private readonly _hash: string;
    private readonly _previousHash: string | null;

    private constructor(data: T, hash: string, previousHash: string | null = null) {
        this._data = data;
        this._hash = hash;
        this._previousHash = previousHash;
    }

    public static async create<T>(
        data: T,
        hashingService: IHashing,
        previousHash: string | null = null
    ): Promise<Block<T>> {
        const currentHash = await Block.calculateHash(data, hashingService, previousHash);
        return new Block<T>(data, currentHash, previousHash);
    }

    public static async calculateHash<T>(
        data: T,
        hashingService: IHashing,
        previousHash: string | null = null
    ): Promise<string> {
        const string = `${JSON.stringify(data)}|${previousHash}`;
        return await hashingService.hash(string);
    }

    public get data(): T {
        return this._data;
    }

    public get hash(): string {
        return this._hash;
    }

    public async isValid(hashingService: IHashing, previousHash: string | null): Promise<boolean> {
        if (previousHash !== this._previousHash) return false;
        const hash = await Block.calculateHash(this._data, hashingService, previousHash);
        return hash === this._hash;
    }

    public serialize(): SerializedBlock<T> {
        return {
            data: this.data,
            hash: this.hash,
            previousHash: this._previousHash
        };
    }

    public static deserialize<T>(block: SerializedBlock<T>): Block<T> {
        return new Block<T>(block.data, block.hash, block.previousHash);
    }
}