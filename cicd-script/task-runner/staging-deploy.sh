#!/bin/bash
set -euo pipefail

with_timestamps() {
    while read -r line; do
        echo -e "$(date '+%D %T')\t$line"
    done
}

main() {
    IP_LIST=($(aws ec2 describe-instances \
		   --filters 'Name=tag:deployment-tag,Values=arvis-crm-task-runner-stg' \
		   --output text \
		   --query 'Reservations[].Instances[].PublicIpAddress[]'))
    for ip in "${IP_LIST[@]}"
    do
	echo "Deploying to $ip"
	scp -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null "./arvis-crm-server.zip" "ubuntu@$ip:/home/ubuntu/arvis-crm-server/"
	ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null ubuntu@$ip 'unzip -o /home/ubuntu/arvis-crm-server/arvis-crm-server.zip -d /home/ubuntu/arvis-crm-server/'
	ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null ubuntu@$ip 'rm /home/ubuntu/arvis-crm-server/arvis-crm-server.zip'
	ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null ubuntu@$ip '/home/ubuntu/arvis-crm-server/cicd-script/task-runner/staging-run.sh'
    done
}

main | with_timestamps
