import {Block} from "./block.js";
import type {IHashing} from "@sorokchat-messenger/cryptography-abstractions";

export class Blockchain<T> {
    private readonly _chain: Block<T>[];
    private readonly _hashingService: IHashing;

    public constructor(hashingService: IHashing) {
        this._chain = [];
        this._hashingService = hashingService;
    }

    public async add(data: T): Promise<void> {
        const previousHash = this._chain.length === 0 ? null : this._chain[this._chain.length - 1]?.hash || null;
        this._chain.push(await Block.create(data, this._hashingService, previousHash));
    }

    public forEach(callback: (value: T) => void): void {
        this._chain.forEach(block => callback(block.data));
    }

    public async isValid(): Promise<boolean> {
        let previous: Block<T> | undefined = undefined;
        for(let index= 0; index < this._chain.length; index++) {
            const current = this._chain[index];
            const previousHash = previous ? previous.hash : null;
            if (current) {
                const isValid = await current.isValid(this._hashingService, previousHash);
                if (!isValid) return false;
            }
            previous = current;
        }
        return true;
    }
}