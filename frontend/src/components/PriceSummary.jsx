import { Alert, Card, Divider, Flex, Typography } from 'antd';
import { getErrorMessage } from '../utils/errors';
import { DISCOUNT_LABELS, formatMoney } from '../utils/format';

const { Text } = Typography;

// Price breakdown from POST /memberships/quote (tariff + options − discount)
export default function PriceSummary({ quote, error, pending, lastQuote, bordered = true }) {
  // A failed or running request keeps the last known price on screen instead of hiding it
  const shown = quote ?? (error || pending ? lastQuote : null);
  return (
    <Card
      className={bordered ? 'soft-card' : undefined}
      variant={bordered ? 'outlined' : 'borderless'}
      title="Розрахунок вартості"
      size={bordered ? undefined : 'small'}
    >
      {error && (
        <Alert
          type="warning"
          showIcon
          title={getErrorMessage(error)}
          description={shown ? 'Нижче — ціна без цієї зміни' : undefined}
          style={{ marginBottom: shown ? 12 : 0 }}
        />
      )}
      {!shown && !error && <Text type="secondary">{pending ? 'Рахуємо…' : 'Оберіть тариф'}</Text>}
      {shown && (
        <Flex vertical gap={8} style={{ opacity: pending || !quote ? 0.5 : 1 }}>
          {shown.lines.map((line) => (
            <Flex key={line.name} justify="space-between" gap={8}>
              <Text>{line.name}</Text>
              <Text>{formatMoney(line.amount)}</Text>
            </Flex>
          ))}
          {shown.discount && (
            <Flex justify="space-between" gap={8}>
              <Text type="success">
                Знижка «{DISCOUNT_LABELS[shown.discount.type]}» −{shown.discount.percent}%
              </Text>
              <Text type="success">−{formatMoney(shown.discount.amount)}</Text>
            </Flex>
          )}
          <Divider style={{ margin: '8px 0' }} />
          <Flex justify="space-between" align="baseline">
            <Text strong>Разом до сплати</Text>
            <span className="price">{formatMoney(shown.total)}</span>
          </Flex>
        </Flex>
      )}
    </Card>
  );
}
