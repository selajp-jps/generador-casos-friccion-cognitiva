export function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="container">
      <div className="card stack" style={{ alignItems: "center", textAlign: "center" }}>
        <div className="spinner" />
        <p style={{ margin: 0 }}>{message}</p>
      </div>
    </div>
  );
}
