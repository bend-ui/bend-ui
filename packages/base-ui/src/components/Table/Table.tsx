import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { table } from '@bend-ui/styled-system/recipes';
import * as React from 'react';
import type { ComponentProps } from 'react';

const { withProvider, withContext } = createSlotRecipeContext(table);

const TableRoot = withProvider('table', 'root');
const TableCaption = withContext('caption', 'caption');
const TableHeader = withContext('thead', 'header');
const TableBody = withContext('tbody', 'body');
const TableFooter = withContext('tfoot', 'footer');
const TableRow = withContext('tr', 'row');
const TableHead = withContext('th', 'head');
const TableHeaderCell = withContext('th', 'headerCell');
const TableCell = withContext('td', 'cell');

export interface TableProps extends ComponentProps<typeof TableRoot> {
  children?: React.ReactNode;
}

const Component = (props: TableProps) => {
  return <TableRoot {...props} />;
};

Object.assign(Component, { displayName: 'Table' });

export const Table = Object.assign(Component, {
  Root: TableRoot,
  Caption: TableCaption,
  Header: TableHeader,
  Body: TableBody,
  Footer: TableFooter,
  Row: TableRow,
  Head: TableHead,
  HeaderCell: TableHeaderCell,
  Cell: TableCell,
});
