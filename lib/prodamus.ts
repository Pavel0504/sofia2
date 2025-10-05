import crypto from 'crypto';

export interface ProductItem {
  name: string;
  price: number;
  quantity: number;
  sku?: string;
}

export interface PaymentLinkParams {
  order_id: string;
  customer_phone?: string;
  customer_email?: string;
  customer_extra?: string;
  products: ProductItem[];
  urlReturn?: string;
  urlSuccess?: string;
  urlNotification?: string;
}

export class ProdamusHmac {
  static create(data: Record<string, any>, secretKey: string): string {
    const processedData = this.strValAndSort(data);
    const jsonString = JSON.stringify(processedData).replace(/\//g, '\\/');

    return crypto
      .createHmac('sha256', secretKey)
      .update(jsonString)
      .digest('hex');
  }

  static verify(data: Record<string, any>, secretKey: string, signature: string): boolean {
    const expectedSignature = this.create(data, secretKey);
    return expectedSignature.toLowerCase() === signature.toLowerCase();
  }

  private static strValAndSort(data: any): any {
    const sorted = this.sortObject(data);

    for (const item in sorted) {
      if (sorted.hasOwnProperty(item)) {
        if (item === 'signature') {
          delete sorted[item];
          continue;
        }
        if (typeof sorted[item] === 'object' && sorted[item] !== null) {
          sorted[item] = this.strValAndSort(sorted[item]);
        } else {
          sorted[item] = String(sorted[item]);
        }
      }
    }

    return sorted;
  }

  private static sortObject(obj: any): any {
    if (Array.isArray(obj)) {
      return obj;
    }

    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    return Object.keys(obj)
      .sort()
      .reduce((result: any, key: string) => {
        result[key] = obj[key];
        return result;
      }, {});
  }
}

export function createPaymentLink(params: PaymentLinkParams): string {
  const secretKey = process.env.PRODAMUS_SECRET_KEY;
  const formUrl = process.env.PRODAMUS_PAYMENT_FORM_URL;

  if (!secretKey || !formUrl) {
    throw new Error('Prodamus configuration missing');
  }

  const data: Record<string, any> = {
    do: 'pay',
    order_id: params.order_id,
    products: params.products,
  };

  if (params.customer_phone) {
    data.customer_phone = params.customer_phone;
  }

  if (params.customer_email) {
    data.customer_email = params.customer_email;
  }

  if (params.customer_extra) {
    data.customer_extra = params.customer_extra;
  }

  if (params.urlReturn) {
    data.urlReturn = params.urlReturn;
  }

  if (params.urlSuccess) {
    data.urlSuccess = params.urlSuccess;
  }

  if (params.urlNotification) {
    data.urlNotification = params.urlNotification;
  }

  const signature = ProdamusHmac.create(data, secretKey);
  data.signature = signature;

  const params_array: string[] = [];

  function buildQuery(obj: any, prefix = ''): void {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        const paramName = prefix ? `${prefix}[${key}]` : key;

        if (value === null || value === undefined) {
          continue;
        } else if (Array.isArray(value)) {
          value.forEach((item, index) => {
            if (typeof item === 'object' && item !== null) {
              buildQuery(item, `${paramName}[${index}]`);
            } else {
              params_array.push(`${paramName}[${index}]=${encodeURIComponent(String(item))}`);
            }
          });
        } else if (typeof value === 'object') {
          buildQuery(value, paramName);
        } else {
          params_array.push(`${paramName}=${encodeURIComponent(String(value))}`);
        }
      }
    }
  }

  buildQuery(data);

  return `${formUrl}?${params_array.join('&')}`;
}
