# Supplier Invoice Types for ERPNext v16

Open **Purchase Invoice** and choose a **Supplier Invoice Type** next to Supplier.

| Type | Items | Purchase Taxes and Charges |
| --- | --- | --- |
| Expense Invoice | Standard item table | Standard tax table and templates |
| Non-Compliant Invoice | Standard item table | Hidden on the form. Purchase tax rows, item tax templates and shipping charges are cleared before ERPNext calculates and posts the invoice. |

Expense Invoice is the default. Existing invoices with a blank type use the regular Purchase Invoice form and accounting behavior.

Both types are stored as standard Purchase Invoices. They post to ERPNext's normal payable and payment ledgers. In Payment Entry, select **Pay**, set **Party Type** to **Supplier**, choose the supplier and matching company and payable account, then select **Get Outstanding Invoices**. Eligible submitted invoices appear under their Purchase Invoice numbers. ERPNext applies its usual permissions, date filters and allocation rules.

The Non-Compliant label describes this form behavior. Standard withholding settings remain in effect. If ERPNext or a localization adds a row to the Purchase Taxes and Charges table during validation, the app blocks the save or submission and asks you to review the tax setup.

## Put the app on GitHub

1. Create an empty repository named `supplier_invoice_types` in your GitHub account.
2. Extract the ZIP. Upload the extracted files and folders so `pyproject.toml` is at the repository root. On GitHub, use **Add file → Upload files**, or push with Git.
3. Copy the repository's clone URL. For a private repo, give your Bench environment read access using your hosting provider's private-repository integration or a GitHub deploy key.

## Install on a self-hosted Frappe/ERPNext v16 Bench

From the Linux Bench directory, run the following. Replace `YOUR-SITE` with your site name.

```bash
bench version
bench --site YOUR-SITE backup
bench get-app https://github.com/tahruq/supplier_invoice_types.git
bench --site YOUR-SITE install-app supplier_invoice_types
bench --site YOUR-SITE migrate
bench --site YOUR-SITE list-apps
```

Reload Desk after installation. On a managed hosting service, use its custom-app deployment flow to add the GitHub repository to your v16 bench and install the app on your site.

## Verify on a test site

1. For one supplier and one company, create an **Expense Invoice**. Add an item and a valid tax row, leave **Is Paid** cleared, and submit it.
2. Create a **Non-Compliant Invoice** for the same supplier, company, and payable account. Confirm the Items table is visible and the Purchase Taxes and Charges table is hidden. Submit it with **Is Paid** cleared. Check the posted payable against the item amounts, accounting for standard discounts and rounding.
3. Create a **Pay** Payment Entry for the supplier with the same company and payable account. Click **Get Outstanding Invoices** and confirm both invoice numbers appear. Allocate a partial payment, submit it, and confirm the remaining balance on the invoice. Pay the balance and confirm the settled invoice stops appearing.
4. Confirm a draft invoice and an invoice for another supplier are excluded.
