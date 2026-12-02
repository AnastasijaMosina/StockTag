export async function POST() {
  return Response.json(
    { error: "Metadata export is not implemented yet." },
    { status: 501 },
  );
}
