

#!/bin/bash
ng serve &

# Wait for app to be ready
echo "Waiting for app to start..."
until curl -s http://localhost:4200 > /dev/null; do
  sleep 1
done

# Open browser at the correct URL
xdg-open http://rupp.edu.kh/admin
