export interface SipgateConfig {
  tokenId: string;
  token: string;
  faxlineId: string;
}

export class SipgateService {
  private baseUrl = "https://api.sipgate.com/v2";
  private authHeader: string;
  private faxlineId: string;

  constructor(config: SipgateConfig) {
    const credentials = Buffer.from(`${config.tokenId}:${config.token}`).toString("base64");
    this.authHeader = `Basic ${credentials}`;
    this.faxlineId = config.faxlineId;
  }

  async sendFax(
    recipient: string,
    base64Content: string,
    filename: string,
  ): Promise<{ sessionId: string }> {
    const response = await fetch(`${this.baseUrl}/sessions/fax`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: this.authHeader,
      },
      body: JSON.stringify({
        faxlineId: this.faxlineId,
        recipient,
        filename,
        base64Content,
      }),
    });

    if (!response.ok) {
      throw new Error(`sipgate API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<{ sessionId: string }>;
  }

  async getFaxStatus(sessionId: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/history/${sessionId}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: this.authHeader,
      },
    });

    if (!response.ok) {
      throw new Error(`sipgate API error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as { faxStatusType: string };
    return data.faxStatusType;
  }
}
