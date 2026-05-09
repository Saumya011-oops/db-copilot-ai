from __future__ import annotations

from datetime import date
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    ForeignKey,
    Integer,
    MetaData,
    Numeric,
    String,
    Table,
    Text,
    select,
)
from sqlalchemy.engine import Engine

sample_metadata = MetaData()

sample_data_registry = Table(
    "sample_data_registry",
    sample_metadata,
    Column("dataset_name", String(100), primary_key=True),
    Column("seeded", Boolean, nullable=False, default=True),
)

analytics_regions = Table(
    "analytics_regions",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("name", String(80), nullable=False, unique=True),
    Column("market_tier", String(30), nullable=False),
)

analytics_customers = Table(
    "analytics_customers",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("customer_name", String(140), nullable=False),
    Column("industry", String(80), nullable=False),
    Column("region_id", ForeignKey("analytics_regions.id"), nullable=False),
    Column("customer_segment", String(40), nullable=False),
    Column("signup_date", Date, nullable=False),
)

analytics_sales_reps = Table(
    "analytics_sales_reps",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("full_name", String(120), nullable=False),
    Column("team_name", String(80), nullable=False),
    Column("region_id", ForeignKey("analytics_regions.id"), nullable=False),
)

analytics_categories = Table(
    "analytics_categories",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("category_name", String(80), nullable=False, unique=True),
)

analytics_products = Table(
    "analytics_products",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("product_name", String(120), nullable=False),
    Column("category_id", ForeignKey("analytics_categories.id"), nullable=False),
    Column("unit_price", Numeric(12, 2), nullable=False),
)

analytics_orders = Table(
    "analytics_orders",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("customer_id", ForeignKey("analytics_customers.id"), nullable=False),
    Column("sales_rep_id", ForeignKey("analytics_sales_reps.id"), nullable=False),
    Column("order_date", Date, nullable=False),
    Column("status", String(30), nullable=False),
    Column("channel", String(30), nullable=False),
    Column("shipping_days", Integer, nullable=False),
)

analytics_order_items = Table(
    "analytics_order_items",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("order_id", ForeignKey("analytics_orders.id"), nullable=False),
    Column("product_id", ForeignKey("analytics_products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("discount_percent", Numeric(5, 2), nullable=False),
    Column("line_total", Numeric(12, 2), nullable=False),
)

analytics_payments = Table(
    "analytics_payments",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("order_id", ForeignKey("analytics_orders.id"), nullable=False),
    Column("payment_date", Date, nullable=False),
    Column("payment_method", String(40), nullable=False),
    Column("payment_status", String(30), nullable=False),
    Column("amount", Numeric(12, 2), nullable=False),
)

analytics_support_tickets = Table(
    "analytics_support_tickets",
    sample_metadata,
    Column("id", Integer, primary_key=True),
    Column("customer_id", ForeignKey("analytics_customers.id"), nullable=False),
    Column("order_id", ForeignKey("analytics_orders.id"), nullable=True),
    Column("priority", String(20), nullable=False),
    Column("status", String(20), nullable=False),
    Column("opened_date", Date, nullable=False),
    Column("resolved_date", Date, nullable=True),
    Column("issue_type", String(80), nullable=False),
    Column("resolution_notes", Text, nullable=True),
)


class SampleSeedService:
    dataset_name = "enterprise_analytics_v1"

    def seed_once(self, engine: Engine) -> None:
        sample_metadata.create_all(engine)
        with engine.begin() as connection:
            existing = connection.execute(
                select(sample_data_registry.c.dataset_name).where(
                    sample_data_registry.c.dataset_name == self.dataset_name
                )
            ).scalar_one_or_none()
            if existing:
                return

            self._insert_seed_data(connection)
            connection.execute(
                sample_data_registry.insert().values(
                    dataset_name=self.dataset_name,
                    seeded=True,
                )
            )

    def _insert_seed_data(self, connection) -> None:
        connection.execute(
            analytics_regions.insert(),
            [
                {"id": 1, "name": "North America", "market_tier": "enterprise"},
                {"id": 2, "name": "Europe", "market_tier": "growth"},
                {"id": 3, "name": "Asia Pacific", "market_tier": "growth"},
                {"id": 4, "name": "Middle East", "market_tier": "emerging"},
            ],
        )
        connection.execute(
            analytics_categories.insert(),
            [
                {"id": 1, "category_name": "Analytics"},
                {"id": 2, "category_name": "Automation"},
                {"id": 3, "category_name": "Security"},
                {"id": 4, "category_name": "Infrastructure"},
            ],
        )
        connection.execute(
            analytics_sales_reps.insert(),
            [
                {"id": 1, "full_name": "Ava Thompson", "team_name": "Enterprise East", "region_id": 1},
                {"id": 2, "full_name": "Liam Carter", "team_name": "Enterprise West", "region_id": 1},
                {"id": 3, "full_name": "Noah Bennett", "team_name": "EMEA Growth", "region_id": 2},
                {"id": 4, "full_name": "Mia Collins", "team_name": "APAC Growth", "region_id": 3},
            ],
        )
        connection.execute(
            analytics_customers.insert(),
            [
                {"id": 1, "customer_name": "Acme Retail Group", "industry": "Retail", "region_id": 1, "customer_segment": "Enterprise", "signup_date": date(2024, 1, 15)},
                {"id": 2, "customer_name": "Bluebird Foods", "industry": "Consumer Goods", "region_id": 2, "customer_segment": "Mid-Market", "signup_date": date(2024, 2, 10)},
                {"id": 3, "customer_name": "Northwind Labs", "industry": "Healthcare", "region_id": 3, "customer_segment": "Enterprise", "signup_date": date(2024, 3, 5)},
                {"id": 4, "customer_name": "Summit Health Systems", "industry": "Healthcare", "region_id": 1, "customer_segment": "Enterprise", "signup_date": date(2024, 4, 11)},
                {"id": 5, "customer_name": "Orbit Media House", "industry": "Media", "region_id": 2, "customer_segment": "SMB", "signup_date": date(2024, 5, 18)},
                {"id": 6, "customer_name": "Zenith Logistics", "industry": "Logistics", "region_id": 4, "customer_segment": "Mid-Market", "signup_date": date(2024, 6, 8)},
                {"id": 7, "customer_name": "Helio Energy", "industry": "Energy", "region_id": 3, "customer_segment": "Enterprise", "signup_date": date(2024, 7, 22)},
                {"id": 8, "customer_name": "Cobalt Finance", "industry": "Finance", "region_id": 1, "customer_segment": "Enterprise", "signup_date": date(2024, 8, 30)},
            ],
        )
        connection.execute(
            analytics_products.insert(),
            [
                {"id": 1, "product_name": "Insight Pro", "category_id": 1, "unit_price": Decimal("199.00")},
                {"id": 2, "product_name": "Forecast Lens", "category_id": 1, "unit_price": Decimal("249.00")},
                {"id": 3, "product_name": "Workflow Orbit", "category_id": 2, "unit_price": Decimal("179.00")},
                {"id": 4, "product_name": "Shield Vault", "category_id": 3, "unit_price": Decimal("329.00")},
                {"id": 5, "product_name": "Cloud Bridge", "category_id": 4, "unit_price": Decimal("289.00")},
                {"id": 6, "product_name": "Signal Stream", "category_id": 2, "unit_price": Decimal("159.00")},
            ],
        )
        connection.execute(
            analytics_orders.insert(),
            [
                {"id": 1, "customer_id": 1, "sales_rep_id": 1, "order_date": date(2026, 1, 5), "status": "completed", "channel": "direct", "shipping_days": 3},
                {"id": 2, "customer_id": 2, "sales_rep_id": 3, "order_date": date(2026, 1, 12), "status": "completed", "channel": "partner", "shipping_days": 5},
                {"id": 3, "customer_id": 3, "sales_rep_id": 4, "order_date": date(2026, 1, 25), "status": "completed", "channel": "direct", "shipping_days": 4},
                {"id": 4, "customer_id": 4, "sales_rep_id": 2, "order_date": date(2026, 2, 8), "status": "refunded", "channel": "direct", "shipping_days": 6},
                {"id": 5, "customer_id": 1, "sales_rep_id": 1, "order_date": date(2026, 2, 15), "status": "completed", "channel": "self-serve", "shipping_days": 2},
                {"id": 6, "customer_id": 5, "sales_rep_id": 3, "order_date": date(2026, 2, 22), "status": "completed", "channel": "partner", "shipping_days": 4},
                {"id": 7, "customer_id": 6, "sales_rep_id": 3, "order_date": date(2026, 3, 3), "status": "completed", "channel": "direct", "shipping_days": 8},
                {"id": 8, "customer_id": 7, "sales_rep_id": 4, "order_date": date(2026, 3, 14), "status": "completed", "channel": "direct", "shipping_days": 3},
                {"id": 9, "customer_id": 8, "sales_rep_id": 2, "order_date": date(2026, 3, 28), "status": "pending", "channel": "direct", "shipping_days": 7},
                {"id": 10, "customer_id": 2, "sales_rep_id": 3, "order_date": date(2026, 4, 6), "status": "completed", "channel": "self-serve", "shipping_days": 5},
                {"id": 11, "customer_id": 3, "sales_rep_id": 4, "order_date": date(2026, 4, 18), "status": "completed", "channel": "partner", "shipping_days": 4},
                {"id": 12, "customer_id": 4, "sales_rep_id": 2, "order_date": date(2026, 4, 30), "status": "completed", "channel": "direct", "shipping_days": 3},
            ],
        )
        connection.execute(
            analytics_order_items.insert(),
            [
                {"id": 1, "order_id": 1, "product_id": 1, "quantity": 4, "discount_percent": Decimal("5.00"), "line_total": Decimal("756.20")},
                {"id": 2, "order_id": 1, "product_id": 3, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("358.00")},
                {"id": 3, "order_id": 2, "product_id": 2, "quantity": 3, "discount_percent": Decimal("10.00"), "line_total": Decimal("672.30")},
                {"id": 4, "order_id": 2, "product_id": 5, "quantity": 1, "discount_percent": Decimal("0.00"), "line_total": Decimal("289.00")},
                {"id": 5, "order_id": 3, "product_id": 4, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("658.00")},
                {"id": 6, "order_id": 3, "product_id": 1, "quantity": 1, "discount_percent": Decimal("0.00"), "line_total": Decimal("199.00")},
                {"id": 7, "order_id": 4, "product_id": 4, "quantity": 1, "discount_percent": Decimal("15.00"), "line_total": Decimal("279.65")},
                {"id": 8, "order_id": 5, "product_id": 6, "quantity": 5, "discount_percent": Decimal("5.00"), "line_total": Decimal("755.25")},
                {"id": 9, "order_id": 5, "product_id": 2, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("498.00")},
                {"id": 10, "order_id": 6, "product_id": 3, "quantity": 3, "discount_percent": Decimal("0.00"), "line_total": Decimal("537.00")},
                {"id": 11, "order_id": 7, "product_id": 5, "quantity": 4, "discount_percent": Decimal("12.00"), "line_total": Decimal("1017.28")},
                {"id": 12, "order_id": 7, "product_id": 1, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("398.00")},
                {"id": 13, "order_id": 8, "product_id": 4, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("658.00")},
                {"id": 14, "order_id": 8, "product_id": 6, "quantity": 3, "discount_percent": Decimal("8.00"), "line_total": Decimal("438.84")},
                {"id": 15, "order_id": 9, "product_id": 2, "quantity": 2, "discount_percent": Decimal("5.00"), "line_total": Decimal("473.10")},
                {"id": 16, "order_id": 10, "product_id": 1, "quantity": 6, "discount_percent": Decimal("5.00"), "line_total": Decimal("1134.30")},
                {"id": 17, "order_id": 10, "product_id": 5, "quantity": 1, "discount_percent": Decimal("0.00"), "line_total": Decimal("289.00")},
                {"id": 18, "order_id": 11, "product_id": 2, "quantity": 4, "discount_percent": Decimal("7.50"), "line_total": Decimal("921.30")},
                {"id": 19, "order_id": 11, "product_id": 3, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("358.00")},
                {"id": 20, "order_id": 12, "product_id": 4, "quantity": 2, "discount_percent": Decimal("0.00"), "line_total": Decimal("658.00")},
            ],
        )
        connection.execute(
            analytics_payments.insert(),
            [
                {"id": 1, "order_id": 1, "payment_date": date(2026, 1, 5), "payment_method": "wire", "payment_status": "paid", "amount": Decimal("1114.20")},
                {"id": 2, "order_id": 2, "payment_date": date(2026, 1, 13), "payment_method": "card", "payment_status": "paid", "amount": Decimal("961.30")},
                {"id": 3, "order_id": 3, "payment_date": date(2026, 1, 26), "payment_method": "wire", "payment_status": "paid", "amount": Decimal("857.00")},
                {"id": 4, "order_id": 4, "payment_date": date(2026, 2, 9), "payment_method": "wire", "payment_status": "refunded", "amount": Decimal("279.65")},
                {"id": 5, "order_id": 5, "payment_date": date(2026, 2, 15), "payment_method": "card", "payment_status": "paid", "amount": Decimal("1253.25")},
                {"id": 6, "order_id": 6, "payment_date": date(2026, 2, 23), "payment_method": "card", "payment_status": "paid", "amount": Decimal("537.00")},
                {"id": 7, "order_id": 7, "payment_date": date(2026, 3, 4), "payment_method": "wire", "payment_status": "paid", "amount": Decimal("1415.28")},
                {"id": 8, "order_id": 8, "payment_date": date(2026, 3, 14), "payment_method": "card", "payment_status": "paid", "amount": Decimal("1096.84")},
                {"id": 9, "order_id": 9, "payment_date": date(2026, 3, 29), "payment_method": "invoice", "payment_status": "pending", "amount": Decimal("473.10")},
                {"id": 10, "order_id": 10, "payment_date": date(2026, 4, 7), "payment_method": "card", "payment_status": "paid", "amount": Decimal("1423.30")},
                {"id": 11, "order_id": 11, "payment_date": date(2026, 4, 18), "payment_method": "wire", "payment_status": "paid", "amount": Decimal("1279.30")},
                {"id": 12, "order_id": 12, "payment_date": date(2026, 5, 1), "payment_method": "invoice", "payment_status": "paid", "amount": Decimal("658.00")},
            ],
        )
        connection.execute(
            analytics_support_tickets.insert(),
            [
                {"id": 1, "customer_id": 1, "order_id": 1, "priority": "medium", "status": "resolved", "opened_date": date(2026, 1, 7), "resolved_date": date(2026, 1, 9), "issue_type": "invoice_question", "resolution_notes": "Clarified invoice split by line items."},
                {"id": 2, "customer_id": 2, "order_id": 2, "priority": "high", "status": "resolved", "opened_date": date(2026, 1, 15), "resolved_date": date(2026, 1, 18), "issue_type": "delivery_delay", "resolution_notes": "Partner shipment updated with new ETA."},
                {"id": 3, "customer_id": 4, "order_id": 4, "priority": "urgent", "status": "resolved", "opened_date": date(2026, 2, 10), "resolved_date": date(2026, 2, 13), "issue_type": "refund_request", "resolution_notes": "Refund processed for damaged item."},
                {"id": 4, "customer_id": 6, "order_id": 7, "priority": "high", "status": "open", "opened_date": date(2026, 3, 6), "resolved_date": None, "issue_type": "integration_support", "resolution_notes": None},
                {"id": 5, "customer_id": 8, "order_id": 9, "priority": "low", "status": "open", "opened_date": date(2026, 3, 30), "resolved_date": None, "issue_type": "payment_followup", "resolution_notes": None},
                {"id": 6, "customer_id": 3, "order_id": 11, "priority": "medium", "status": "resolved", "opened_date": date(2026, 4, 20), "resolved_date": date(2026, 4, 22), "issue_type": "license_update", "resolution_notes": "Provisioned additional seats."},
            ],
        )


sample_seed_service = SampleSeedService()
