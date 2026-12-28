// Power Query M. Create a text parameter DataFolder pointing to the local revops/data directory.
let
    Source = Csv.Document(File.Contents(DataFolder & "/opportunities.csv"),[Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    Header = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    Typed = Table.TransformColumnTypes(Header,{{"opportunity_id", type text},{"account_id", type text},{"lead_id", type text},{"market", type text},{"industry", type text},{"rep", type text},{"source", type text},{"stage", type text},{"outcome", type text},{"amount_usd", Currency.Type},{"probability", type number},{"opened", type date},{"closed", type date},{"expected_close", type date},{"last_activity", type date},{"snapshot_date", type date},{"provenance", type text}},"en-US"),
    Valid = if Table.RowCount(Typed) <> Table.RowCount(Table.Distinct(Typed,{"opportunity_id"})) or Table.RowCount(Table.SelectRows(Typed, each [provenance] <> "synthetic" or not Text.StartsWith([opportunity_id],"PRACTICE-"))) > 0 then error "Invalid practice data or duplicate ID" else Typed
in Valid
