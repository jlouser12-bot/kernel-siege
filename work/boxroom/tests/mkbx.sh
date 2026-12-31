{ echo "const PART='$1';"; cat boxlib.inc; cat $2; echo "return {...end(),o}"; } > bx$1.js
