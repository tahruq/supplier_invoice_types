app_name = "supplier_invoice_types"
app_title = "Supplier Invoice Types"
app_publisher = "Supplier Invoice Types contributors"
app_description = "Three supplier invoice types on the ERPNext Purchase Invoice."
app_email = "maintainer@example.com"

required_apps = ["erpnext"]

after_install = "supplier_invoice_types.setup.install_fields"
after_migrate = "supplier_invoice_types.setup.install_fields"

doctype_js = {
    "Purchase Invoice": "public/js/purchase_invoice.js",
}

doc_events = {
    "Purchase Invoice": {
        "before_validate": "supplier_invoice_types.invoice.prepare_invoice",
        "validate": "supplier_invoice_types.invoice.validate_invoice",
        "before_submit": "supplier_invoice_types.invoice.validate_invoice",
    },
}
