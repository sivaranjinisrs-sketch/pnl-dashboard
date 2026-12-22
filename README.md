# PnL Dashboard

This is an Angular application for a real-time Profit and Loss (PnL) Processing and Reporting Application built using Angular 22, ASP.NET Core Web API, SQL Server, RabbitMQ and SignalR.

## Features

- Upload CSV files for start-of-day PnL data.
- Receive real-time PnL messages through RabbitMQ.
- Validate PnL records.
- Exclude records where PnL amount is zero.
- View Valid and Excluded PnL records separately.
- View dashboard summary.
- Get real-time dashboard updates using SignalR.
- Download reports as CSV files.

## Technologies Used

- Angular 22
- TypeScript
- Bootstrap
- ASP.NET Core Web API
- SQL Server
- RabbitMQ
- SignalR
- Entity Framework Core

## How to Run

Install the dependencies:

```bash
npm.cmd install
```

Start the application:

```bash
npm.cmd start
```

Open the browser:

```text
http://localhost:4200/
```

## Dashboard Screenshot

![PnL Dashboard](screenshots/pnl-dashboard.png)

## Backend Repository

[View .NET Backend on GitHub](https://github.com/sivaranjinisrs-sketch/PnL-Processing-Application)