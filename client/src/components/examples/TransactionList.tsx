import TransactionList from "../TransactionList";

export default function TransactionListExample() {
  return (
    <div className="p-4">
      <TransactionList currentMonth="2024-11" />
    </div>
  );
}
