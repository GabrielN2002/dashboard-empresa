# Clientes y envíos

This dashboard keeps customer records and tracks the merchandise sold to each customer. Open **Datos del Cliente** to see contact details and occupations. Switch to **Mercancia Transportada** to see each shipment’s merchandise, seller, sale date, price, and customer ID.

The app uses Next.js and Drizzle ORM to read and write a local SQLite database. The repository includes a ready-to-use database, `local.db`, with **2 customers and 4 shipments**. You can open the dashboard and test it immediately after setup.

## Run the project locally

1. Clone the repository, or download and extract the ZIP and open a terminal in the folder containing `package.json`.

   ```sh
   git clone https://github.com/GabrielN2002/dashboard-empresa.git
   cd dashboard-empresa
   ```

2. Install the dependencies.

   ```sh
   npm install
   ```

3. Create a file named `.env` and add this line so the app opens the included database.

   ```dotenv
   DB_FILE_NAME=file:local.db
   ```

4. Start the development server and leave the terminal running.

   ```sh
   npm run dev
   ```

5. Open [localhost:3000](http://localhost:3000) and click **Abrir panel**. If the terminal shows a different local port, open that address. Press `Ctrl+C` in the terminal when you’re finished.

## Add, edit, and remove rows

The **Edit** menu acts on the tab you’re viewing. Each row also has a **…** menu in the **Actions** column.

| Task | Steps |
| --- | --- |
| Add a customer | On **Datos del Cliente**, choose **Edit → Add Row**. Enter a unique **ID del cliente**, fill in any contact or occupation details, and click **Añadir cliente**. The ID is text, so it can include leading zeros and hyphens. It stays fixed after creation. |
| Add a shipment | On **Mercancia Transportada**, choose **Edit → Add Row**. Enter the merchandise and sale details. Use a whole number for **Precio** if you enter a price. Under **ID del cliente**, choose an existing customer or **Sin cliente**. Click **Añadir envío**. The database assigns the shipment ID. |
| Edit a row | Open the row’s **… → Edit**, or check exactly one row and choose **Edit → Edit Row**. Update the fields and click **Guardar cambios**. |
| Remove rows | Open **… → Delete** for one row, or check the rows you want to remove and choose **Edit → Remove Row**. Review the ID or row count in the dialog, then click **Eliminar** to confirm or **Cancelar** to keep them. |

A customer with linked shipments can only be removed after those shipments are reassigned, unlinked, or deleted. To keep a shipment while removing its customer, edit the shipment, choose **Sin cliente**, and click **Guardar cambios**.

## Quick walkthrough for grading

1. In **Datos del Cliente**, add a customer with ID `DEMO-01` and name `Ana`. Confirm the new row appears.
2. In **Mercancia Transportada**, add a shipment with **Mercancía** set to `Monitor`, **Precio** set to `200`, and **ID del cliente** set to `DEMO-01 Ana`. The saved row should show `DEMO-01` in the customer ID column.
3. Edit that shipment, change the price to `225`, and save. Refresh the page, reopen **Mercancia Transportada**, and verify the price is still `225`. Choose **File → Print** to preview the active table.
4. To clean up, delete the demo shipment first, then delete customer `DEMO-01`. On a fresh copy, you should be back to 2 customers and 4 shipments.

To inspect how the sample database was built, see the table definitions and sample inserts in [dashboard.sql](./dashboard.sql). The app saves changes directly to `local.db`.
