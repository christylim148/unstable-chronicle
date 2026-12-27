#!/bin/bash
# two devices on one Wi-Fi: lan.sh up | down | nonames (the router does not pass multicast on) | names
B=br9
case $1 in
up) ip netns add d1 2>/dev/null; ip netns add d2 2>/dev/null; ip link show $B >/dev/null 2>&1 || ip link add $B type bridge mcast_snooping 0; ip addr add 192.168.77.1/24 dev $B 2>/dev/null; ip link set $B up
  for i in 1 2; do ip link add v$i type veth peer name w$i 2>/dev/null; ip link set v$i master $B up; ip link set w$i netns d$i; ip netns exec d$i ip addr add 192.168.77.1$i/24 dev w$i; ip netns exec d$i ip link set w$i up; ip netns exec d$i ip link set lo up; ip netns exec d$i ip route add default via 192.168.77.1; done;;
nonames) for i in 1 2; do ip netns exec d$i iptables -I OUTPUT -d 224.0.0.0/4 -j DROP; done;;
names) for i in 1 2; do ip netns exec d$i iptables -D OUTPUT -d 224.0.0.0/4 -j DROP; done;;
down) ip netns del d1; ip netns del d2; ip link del $B;;
esac
