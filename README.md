# Supplier Invoice Types for ERPNext v16

Open **Purchase Invoice** and choose **Supplier Invoice Type** above **Supplier**.

| Type | Items | Purchase Taxes and Charges | Update Stock |
| --- | --- | --- | --- |
| Stock Invoice | Standard item table | Standard tax table and templates | On |
| Expense Invoice | Standard item table | Standard tax table and templates | Off |
| Non-Compliant Invoice | Standard item table | Hidden on the form. Purchase tax rows, item tax templates and shipping charges are cleared before ERPNext calculates and posts the invoice. | Off |

Stock Invoice is the default for new invoices. Expense Invoice restricts Supplier to records directly in the **Expense** Supplier Group. The group name is matched without regard to capitalization. Create that group if needed and assign at least one test supplier to it. The app checks group membership on save and submit. If you change the type after choosing a supplier, reselect the supplier for Expense Invoice. Stock and Non-Compliant invoices use the standard Supplier lookup. The invoice type controls Update Stock on drafts. When upgrading, select Stock Invoice on any existing draft that should receive stock on submission.

All three types are stored as standard Purchase Invoices. They post to ERPNext's normal payable and payment ledgers. In Payment Entry, select **Pay**, set **Party Type** to **Supplier**, choose the supplier and matching company and payable account, then select **Get Outstanding Invoices**. Eligible submitted invoices appear under their Purchase Invoice numbers. ERPNext applies its usual permissions, date filters and allocation rules.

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

## Upgrade an existing installation

Back up the site and deploy the latest app revision. On a self-hosted bench with a clean app checkout, run:

```bash
bench --site YOUR-SITE backup
git -C apps/supplier_invoice_types pull --ff-only
bench --site YOUR-SITE migrate
bench restart
```

Reload Desk, then verify the three types on a test site.

## Verify on a test site

1. Create a **Stock Invoice** with a stock item and receiving warehouse. Use an item that has not already been received through a Purchase Receipt. Add a valid tax row, confirm **Update Stock** is checked, leave **Is Paid** cleared, and submit. Verify that the Stock Ledger shows the receipt.
2. Create an **Expense Invoice** for the same company. Confirm the Supplier lookup includes your Expense-group supplier and excludes a supplier from another group. If testing payment of all three invoices together, use the Expense-group supplier for the Stock Invoice as well. Add an item and a valid tax row, leave **Is Paid** cleared, and submit it.
3. Create a **Non-Compliant Invoice** for the same supplier, company, and payable account. Confirm the Items table is visible and the Purchase Taxes and Charges table is hidden. Submit it with **Is Paid** cleared. Check the posted payable against the item amounts, accounting for standard discounts and rounding.
4. Create a **Pay** Payment Entry for the supplier with the same company and payable account. Click **Get Outstanding Invoices** and confirm all three invoice numbers appear. Allocate a partial payment, submit it, and confirm the remaining balance on the invoice. Pay the balance and confirm the settled invoice stops appearing.
5. Confirm a draft invoice and an invoice for another supplier are excluded.
