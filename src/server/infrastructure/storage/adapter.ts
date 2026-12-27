export type StoredObject = {
    key: string;
    url: string;
    contentType: string;
    size: number;
};

export type UploadObjectInput = {
    key: string;
    body: Uint8Array;
    contentType: string;
    cacheControl?: string;
};

export interface StorageAdapter {
    upload(input: UploadObjectInput): Promise<StoredObject>;
    delete(key: string): Promise<void>;
    getUrl(key: string): Promise<string>;
}

/**
 * Inject a provider implementation (S3-compatible, local, or managed storage)
 * at the application boundary. Never expose provider credentials to the client.
 */
export function createStorage(adapter: StorageAdapter): StorageAdapter {
    return adapter;
}
