# Finance Manager

A program to manage finances

## Pages

### Dashboard

- Select Period: Last Batch, Past Month, Full Budget Period, Custom

### Transactions

- Search by criteria

### Import

- Pages: File Upload, Categorization, Verification

### Budgets

- Opens to currently active budget
- Budget Selector top right corner + Add button
- Add button should require specific name + period + optional budget to clone from.
- Categories grid - add, remove

#### GET /api/budget

```
{
    id: number,
    name: string,
    startDate: string,
    endDate: string,
}[]
```

#### GET /api/budget/{id}

```
{
    id: number,
    name: string,
    startDate: string,
    endDate: string,
}[]
```

#### POST /api/budget

```
{
    name: string,
    startDate: string,
    endDate: string,
    cloneId: number,
}
```

#### PUT /api/budgets/{id}

```
{
    name: string,
    categories: ({ name: string } | { id: number })[]
}
```

### Sources

- Opens to page with two grids - one containing all sources other containing file definitions
- Selecting rows in either grid should highlight references

### Categories

- Opens to a page containing a grid

### Account

- Done
