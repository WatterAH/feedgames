import { getToken } from "@/lib/token";

interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
}

class Request {
  async get<T>(url: string, token?: string): Promise<T> {
    const res = await fetch(url, { headers: this.auth(token) });
    const data: ApiResponse<T> = await res.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  }

  async post<T>(url: string, body: any, formDataContent?: boolean): Promise<T> {
    const res = await fetch(url, {
      method: "POST",
      headers: formDataContent ? this.auth() : this.json(),
      credentials: "include",
      body: body,
    });
    const data: ApiResponse<T> = await res.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  }

  async put<T>(url: string, body: any, formDataContent?: boolean): Promise<T> {
    const res = await fetch(url, {
      method: "PUT",
      headers: formDataContent ? this.auth() : this.json(),
      body: body,
    });
    const data: ApiResponse<T> = await res.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  }

  async delete<T>(url: string, body?: any): Promise<T> {
    const res = await fetch(url, {
      method: "DELETE",
      headers: this.json(),
      body: JSON.stringify(body),
    });
    const data: ApiResponse<T> = await res.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  }

  private auth(token: string = getToken()): Record<string, string> {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private json(): Record<string, string> {
    return { "Content-Type": "application/json", ...this.auth() };
  }
}

const request = new Request();

export default request;
