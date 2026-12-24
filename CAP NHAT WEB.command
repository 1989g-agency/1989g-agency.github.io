#!/bin/zsh
cd "${0:A:h}"
python3 cong-cu/capnhat.py
echo; read -sk1 "?Bấm phím bất kỳ để đóng."
