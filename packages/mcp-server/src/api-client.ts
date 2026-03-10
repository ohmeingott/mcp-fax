export class McpFaxClient {
  constructor(
    private baseUrl: string,
    private apiKey: string,
  ) {}

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
        ...options?.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      const error = data as { error: { message: string } };
      throw new Error(error.error?.message ?? `API error: ${response.status}`);
    }

    return data as T;
  }

  async sendFax(to: string, documentBase64: string, filename?: string) {
    return this.request<{ id: string; status: string; created_at: string }>("/v1/fax/send", {
      method: "POST",
      body: JSON.stringify({ to, document: documentBase64, filename }),
    });
  }

  async getFaxStatus(faxId: string) {
    return this.request<{ id: string; status: string }>(`/v1/fax/${faxId}`);
  }

  async listFaxes(limit?: number) {
    const params = limit ? `?limit=${limit}` : "";
    return this.request<{ data: Array<{ id: string; status: string }>; has_more: boolean }>(
      `/v1/fax${params}`,
    );
  }
}
