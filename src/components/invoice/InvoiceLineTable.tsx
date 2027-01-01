import { useCallback } from 'react';
import { toEnDigits } from '@/lib/persian';
import type { Product } from '@/types/product';
import constants from './invoiceConstants';

interface LineInput {
  id: string;
  description: string;
  cartons: number;
  quantity: number;
  unit: string;
  unitPriceMinor: number;
  taxRate: number;
  discountRate: number;
  productId?: string | null;
}

const calcRow = (l: LineInput) => {
  const gross = l.quantity * l.unitPriceMinor;
  const discount = Math.round(gross * (l.discountRate / 100));
  const taxable = gross - discount;
  const tax = Math.round(taxable * (l.taxRate / 100));
  const rowTotal = taxable + tax;
  return { gross, discount, taxable, tax, rowTotal };
};

interface InvoiceLineTableProps {
  lines: LineInput[];
  products: Product[];
  currency?: string;
  onLineChange: (id: string, patch: Partial<LineInput>) => void;
  onAddLine: () => void;
  onRemoveLine: (id: string) => void;
}

export default function InvoiceLineTable({
  lines,
  products,
  currency = 'IRR',
  onLineChange,
  onAddLine,
  onRemoveLine,
}: InvoiceLineTableProps) {
  const handleLineChange = useCallback(
    (id: string, patch: Partial<LineInput>) => {
      onLineChange(id, patch);
    },
    [onLineChange]
  );

  return (
    <section
      className="rounded-xl p-5"
      style={{
        background: constants.CARD_BG,
        borderRadius: constants.CARD_RADIUS,
        padding: constants.CARD_PADDING,
      }}
    >
      <div style={constants.sectionHeaderStyle}>
        <span style={constants.sectionDotStyle} />
        <h2 style={constants.sectionTitleStyle}>ردیف‌های فاکتور</h2>
        <button
          type="button"
          onClick={onAddLine}
          style={{
            background: 'transparent',
            color: constants.AMBER,
            border: '1px solid rgba(245,158,11,0.45)',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '12px',
            cursor: 'pointer',
            marginLeft: 'auto',
          }}
        >
          + افزودن ردیف
        </button>
      </div>
      <div style={{ overflowX: 'auto', borderRadius: '8px' }}>
        <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr style={{ background: constants.INPUT_FILL_BG }}>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                ردیف
              </th>
              <th
                className="px-4 py-3 text-right font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                کد و مشخصات کالا *
              </th>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                کارتن
              </th>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                تعداد / مقدار *
              </th>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                واحد
              </th>
              <th
                className="px-4 py-3 text-end font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                قیمت واحد (ریال)
              </th>
              <th
                className="px-4 py-3 text-end font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                جمع (ریال)
              </th>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                درصد افزوده
              </th>
              <th
                className="px-4 py-3 text-center font-medium text-sm"
                style={{ color: constants.MUTED }}
              >
                درصد تخفیف
              </th>
              <th className="px-4 py-3 text-center"></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const row = calcRow(line);
              const currentProduct = line.productId
                ? products.find(p => p.id === line.productId)
                : undefined;
              return (
                <tr
                  key={line.id}
                  style={{
                    background: 'transparent',
                    transition: 'background 150ms',
                    borderBottom: constants.SECTION_DIVIDER,
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLTableRowElement).style.background = '#1A1D23';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLTableRowElement).style.background = 'transparent';
                  }}
                >
                  <td
                    className="px-4 py-3 text-center"
                    style={{
                      color: constants.MUTED,
                      fontSize: '13px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {index + 1}
                  </td>
                  <td className="px-4 py-3" style={{ color: '#E4E4E7', fontSize: '13px' }}>
                    <select
                      value={line.productId ?? ''}
                      onChange={e => {
                        const productId = e.target.value || null;
                        if (!productId) {
                          handleLineChange(line.id, { productId: null });
                          return;
                        }
                        const product = products.find(p => p.id === productId);
                        if (!product) return;
                        handleLineChange(line.id, {
                          productId: product.id,
                          description: product.name,
                          unitPriceMinor:
                            product.currency === currency
                              ? product.sale_price_minor
                              : line.unitPriceMinor,
                        });
                      }}
                      className="w-full mb-1 px-2 py-1 text-xs"
                      style={{ ...constants.inputStyle, fontSize: '12px', padding: '4px 8px' }}
                      aria-label={`محصول ردیف ${index + 1}`}
                    >
                      <option value="">بدون محصول</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                          {p.is_active ? '' : ' (غیرفعال)'}
                          {p.currency !== currency ? ` · ${p.currency}` : ''}
                        </option>
                      ))}
                      {line.productId && !products.some(p => p.id === line.productId) && (
                        <option value={line.productId}>محصول {line.productId}</option>
                      )}
                    </select>
                    <input
                      type="text"
                      value={line.description}
                      onChange={e => handleLineChange(line.id, { description: e.target.value })}
                      placeholder="توضیحات یا متن سفارشی…"
                      className="w-full px-3 py-2 text-sm"
                      style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
                      required
                    />
                    {currentProduct && currentProduct.currency !== currency && (
                      <div style={{ color: constants.MUTED, fontSize: '11px', marginTop: '2px' }}>
                        قیمت محصول به {currentProduct.currency} است؛ قیمت این ردیف تغییر نکرده است.
                      </div>
                    )}
                  </td>
                  <td
                    className="px-4 py-3 text-center"
                    style={{ color: '#E4E4E7', fontSize: '13px' }}
                  >
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={line.cartons}
                      onChange={e =>
                        handleLineChange(line.id, { cartons: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 text-sm text-center font-mono"
                      dir="ltr"
                      style={{
                        ...constants.inputStyle,
                        fontSize: '13px',
                        padding: '6px 10px',
                        fontVariantNumeric: 'tabular-nums',
                        fontFamily: "'JetBrains Mono', Consolas, monospace",
                      }}
                    />
                  </td>
                  <td
                    className="px-4 py-3 text-center"
                    style={{ color: '#E4E4E7', fontSize: '13px' }}
                  >
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={line.quantity}
                      onChange={e =>
                        handleLineChange(line.id, { quantity: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 text-sm text-center font-mono"
                      dir="ltr"
                      style={{
                        ...constants.inputStyle,
                        fontSize: '13px',
                        padding: '6px 10px',
                        fontVariantNumeric: 'tabular-nums',
                        fontFamily: "'JetBrains Mono', Consolas, monospace",
                      }}
                      required
                    />
                  </td>
                  <td
                    className="px-4 py-3 text-center"
                    style={{ color: '#E4E4E7', fontSize: '13px' }}
                  >
                    <input
                      type="text"
                      value={line.unit}
                      onChange={e => handleLineChange(line.id, { unit: e.target.value })}
                      placeholder="واحد"
                      className="w-full px-3 py-2 text-sm text-center"
                      dir="ltr"
                      style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
                    />
                  </td>
                  <td className="px-4 py-3 text-end" style={{ color: '#E4E4E7', fontSize: '13px' }}>
                    <input
                      type="text"
                      dir="ltr"
                      value={constants.printMoney(line.unitPriceMinor)}
                      onChange={e =>
                        handleLineChange(line.id, { unitPriceMinor: parseDigits(e.target.value) })
                      }
                      placeholder="قیمت واحد"
                      className="w-full px-3 py-2 text-sm text-end font-mono"
                      style={{ ...constants.inputStyle, fontSize: '13px', padding: '6px 10px' }}
                      required
                    />
                  </td>
                  <td
                    className="px-4 py-3 text-end font-medium"
                    style={{
                      color: constants.TEXT,
                      fontSize: '13px',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {constants.printMoney(row.rowTotal)}
                  </td>
                  <td
                    className="px-4 py-3 text-center"
                    style={{ color: '#E4E4E7', fontSize: '13px' }}
                  >
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={line.taxRate}
                      onChange={e =>
                        handleLineChange(line.id, { taxRate: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 text-sm text-center font-mono"
                      dir="ltr"
                      style={{
                        ...constants.inputStyle,
                        fontSize: '13px',
                        padding: '6px 10px',
                        fontVariantNumeric: 'tabular-nums',
                        fontFamily: "'JetBrains Mono', Consolas, monospace",
                      }}
                    />
                  </td>
                  <td
                    className="px-4 py-3 text-center"
                    style={{ color: '#E4E4E7', fontSize: '13px' }}
                  >
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={line.discountRate}
                      onChange={e =>
                        handleLineChange(line.id, { discountRate: Number(e.target.value) || 0 })
                      }
                      className="w-full px-3 py-2 text-sm text-center font-mono"
                      dir="ltr"
                      style={{
                        ...constants.inputStyle,
                        fontSize: '13px',
                        padding: '6px 10px',
                        fontVariantNumeric: 'tabular-nums',
                        fontFamily: "'JetBrains Mono', Consolas, monospace",
                      }}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => onRemoveLine(line.id)}
                      style={{
                        background: 'transparent',
                        color: '#71717A',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        lineHeight: 1,
                      }}
                    >
                      ×
                    </button>
                  </td>
                </tr>
              );
            })}
            {lines.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-12 text-center"
                  style={{ color: constants.MUTED }}
                >
                  هنوز ردیفی ثبت نشده است. با دکمه «افزودن ردیف» اولین ردیف را اضافه کنید.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function parseDigits(s: string): number {
  return Number(toEnDigits(s.replace(/,/g, '').replace(/'/g, ''))) || 0;
}
