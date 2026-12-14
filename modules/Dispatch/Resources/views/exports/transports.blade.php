<table>
    <thead>
        <tr>
            @foreach($headers as $header)
                <th style="font-weight: bold; background-color: #4472C4; color: white;">{{ $header }}</th>
            @endforeach
        </tr>
    </thead>
    <tbody>
        <tr>
            @foreach($example as $value)
                <td>{{ $value }}</td>
            @endforeach
        </tr>
    </tbody>
</table>
