    const embeddedHeroReferences = {'bjorn': 'data:image/png;base64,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', 'agnes': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAABACAYAAAD1Xam+AAA0W0lEQVR42u29d7xkVZX3/d0n16lcN9++oXM3Dd00DYKNkuwmCIzYBAcHFUEFQTGMghGFccR3HB1ldETHLBieMY0IMggGwoAPCg00mc7p5nsr18n7+ePUrYaZZ9548a3L3MWHruoKp2ufvdfaa/3WWr8NC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7IgC7Ig/3elkErOPpWKIqSha1JTFQnI2TeEEC+7cSsv/qtUFEUKIaQihFSUF49f+e+1JOL7oCjxvRBCivheyP8OY9eEIhVFSCHE7Jj/fxn3S65xPd15xsZnAGTKMkkmEiRNA6Gq+H4IgOt7VBoN6o77Z/lNfy5RNZUwCKWiKKQTFgnLIGtZSEVDRAEAjh9Q8VzKlRpBGGHqunB9/2W34sWhFS4TpkE2lSKXtAEIwwhVVfCCkGK1iuP71BsOAHbCErPPXwZKTzqdJGeaGJaFHwTomoYfBMzUatTqdbwg/LPqwEv6D2lCIZCRTNsWPYUCaSuBIgSRlHhBgKFpGLoKgOeHTJUrjBVncD2fQioppqu1ebvrR4CmKrKQTpOyE5iajq5p8fsv8HRUTaCpGg3HY3R6molSGSGliF5Gyr/y8KU89+ROaekag93d5FJJhKIgo4ggjEfqhwGqEEihEPgeFcelWKlQaTgoQohIzk/HQFVVwjCU+Uya7mwW2zQRQhCEIYamEUaHZtrxPYrVGhPTRQIZiXltAJo7v+zMZRju6o6VPAiIpCSK4p1f07WmoVBRhEDTFKoNl30TE5RrdYZyWbG3WJqPyi8t06S/s0DGShBJiR9FEEWoqtoygpqioCoCRVGwTBUvkIxOTrFvchpARNH8NwPHHraKh55+VqYTFoNdnXRk41DQ8SKiSBKEAaGUqELgBwF+JDF1DV3V8MOAyXKFyXgNiCAM59XYDU3FDyO5uLODXDaLEAJNUXF8D1VR0FQVGUXUQx9b1WMdiSJcz2PXyAhBFIkokvPTAAAym06yvLevObAATagtQ6CoAlVKTNMkCCK8pktsGwbVhsuu0dF5GxJYpilXDyzC0DU8PzZ6pq4RhCGO52PqOqapEzTfMwydZEKh1oiQkWTf9BQj41MYqiq8ebbo/5NBVBQMVZGrBgcwTRNTA0MPmS7HG4GuaQgh8HwfT0bYmoEQEEbx+4auU6zV2XFwhCiK5s1aWDbYz459B2VXPsdgZydSSgxdx/N9QimxNJ1IRihCIYpCwhe8L4Sg5jg8t/8AuqqIZljw58Co5k5SlslARydeFBCGPrZhoAiB47koqsA2DISiMVOvxUqgaBBB3fMwNI3eXBZD1zANfV7F/IaqyiU93RhN78Y0498fRRGaqmKbBnXPIwoj7IROyjZoOB6VaoCMJH4QkLNTJBIWgZzfeFgmlUQRQvZ3daEoKmEQ4ngRYzMxxpFJmiiqipSSUEpszYh3DhmHBIYe37t8OsVwTxdCCKmp6rwY+64DI6Qsk75CAcf3UZVY1UIpMRQFiUQR8Wui+Sgjia5qOGG8SXTmsvhhJF9KcFx5iZRfFjLZlqs/u8tHUpJJ2tiGQRBEKEKQ1C28oLn7W0bLQ0hYCfKpFK7nzwstEEIQBqEs5NJ05pIIRRCGITKSqErs8seglk7aNqk2HHRdoOuChGXQ8HyklMzqfNa2IIrkfM0MFDJpytWa1BQRu/dhPMcNz0NXNVIJDUMPMTWoOw75lIWqqUQyDgtmxQ1CZBQx0Jmjp5AnCEPZztmiysw0mlCIIikTiQRBGJJOJGaxgEMKL2nOt0QIgRCipS8p3cL1fVKahopAvoQbwZyvL1XTqHtebOEtE9sw6EiI5i4PQfDiuFYRAl2Jld7QJbZh4AY+vgyoNBqYtoVp6G1vBBRVQVMVenMFAJIJJXb9DQXDiAHAdEpD1wW2qeOGAbVGhO9LojBCVxVcPyCIIqaKRYrVBtlFBQzTnHdugG4ZTJcrMt+RwerNsHtqkslyhXKjgaKo6LqGG4Dnq7hNXTf0kHQiJJXQUBSVhGGQSUp0RcEyFLptlc5MGkWIto0JjaEC6XxBqklDGkMFyr5Do1ZD1yN0PUICalPZpYxa/wMEUYQXhghFYJiSgIiJSgVlMIcxVHjJ0oTaXF8wDALStkVXNoMXSVKWpBLIFtqvAR0JwVRDaT5KNM3Ea6YEDT2e9IlSGb0rw/CyTkZDCQ/vlm7daVvTHwah7M5lMU0dL4jnquZ6pGwDQxOUqh6ppIrvS7xAoikqtYZLoKmETaCn6jrM4EJSxVrWj5VLIos1xLOjslFtzJv4N3A8mRss0LViiFKjEYN+gFuv0NkE/BQhcFEp12poqornH3Lt/TAglbCAkCAMcDzBvgAShkEqaVNu0+yQt3daGkMFrHQMdDZaf0CHKdjXiDB0HV2P8P1Y9XQ9AuIQyA8FvSnJlAumquNrgkTzWgyBv29GZmxblGpzN/459wA0VZEDnXHsH8gQzxfUGxJDl63dvxJEvGhTD0MUIajWIzw/TovNVOvkQpWlapITh3vpWdoDbV4kYicSeF4c31ZqHqEAL5DUGz6O7zNTcqm7fhz/G0YrKxIbPo2G79FVyHNUbw9HdudZaRh0e8pLC9a8xLKuP8um/l429feSMgwc30dTlVmjiev7KIpKww1xA+JHP6DuhFQaKnXPp+F5yChCKApZ227bdaAoscIODvRysm1jjMeK6vsKU64kiKKmwseK35uSdJixXU9YMd4xWhW4zbIHPZAs9zUGB3qxFuVRFAVHzC0gOKcegGUaclFnR2z9XI+0lWjF/p6vUKxXsXQDK9DRhGSKiHoYEvgBlmHG2QEhsC2DrGUC8Pz2EaYfrlDxPDRVEbN543bEABRF4AQhhqFT9zy0ZmZDbQJXYSSZBbFUReAFAZauY+oaoYwndt/2A4RdneSqHnU3YMf+/cgwYj4lBFVVFeUDRSnqAYPD3Tw1E4eE+0YmWTGwCDcIUYXA9VyEUNAVpYV9OL7fwgBkFKErgigMEYpC3XFaxqM914AinO1jcmq0RsO2SCeTWHYCGUnqjSjeEF0dw5SxUWjOqu8rSGhumD6aqmJqGqqq4asaI0/vxp2uIGUk3OrcFkXN6d2MoogDk1NMV6qt+P6FkjYNLF1H0xQCKUBVY/QfCMIQN/BbYUDKTlKwk5y+aR0Vz4Mg5B2nbWjbyZdSEkUS/kPufnRyCtNQsHS9tdsHYYiiKCgidvsbno/rhZiqjqEoXPXOc6gY0Ndhk+nJEknJzn/7/LwxAAlDJ4oiuno7eWTPOOed9grOO+0VCCBhmocAM8dFVRRUTX2BRxCgqRq2pTJVb7Q+5zQ9K01p3yzA8v445V3vTXLNVefj+D5CVUA5pAehjHBdCMMQx5E4jiQMQwRxPUzYBAYBqo7Dpo0r6TtsMa7rkU2l2hsE9PxABEFAOmmjKwqaFgNhgQyZqdcwNQ3nBWWuQRChCcmSziRl18HUdLwoiMMABZ7dv5/jX3M0Z5z7Sob7urnpjj+1LQKsND0AN/CZKJVJmgYXb3kF6wY7mKk4RFJS99y4GERVEUKQSdg0fI8wDNFVhUwigeP5vG7DUq584xk8vW+cq7e8ivyiAsvP+MC8AAMLmTSVhiNXvmY9r1vVi7Gyj4995lP8z8l9qKqKHwXoitLKCtiGTtRExxVF4HgeuiKYrDZYlEty5jFDrBzI0nBdXD940fppN9k1MiLRFW689iOYQ6uZKVfiktAmxqOh/KdNUQjRSgfS1BUJGLreyhr84H1/hdGXo1KpyRPfsbmtswCyI5NpTqb6op19eUeKDcvyNJwGnh9iJ+IbUXZchnvSnHnkAFEUUndcgiAim0rPFgJx4RmvZsXyPoaOGH5JUyL/n7wfKSnWqkQSqrU6A1md8QNFHt83xfjMDIoQ1J0GUkoUVSGUIaomyFl2nPVohjau73PrIzu57G3n4TRxkqu3vAoZ1xi0tfLfe9MVFCtVufLwpXzjgo38jwef4x3rjgDgmQd2kkna6IpGPfCYLFfIJu24PiCSzfRfhB+GSFVh98FRdh8cY9eBIjndwPE8gjBgqlKBNiwOU1UVYel0bFjKeadfyGO/vh1NKCQMgyAK49Cm6fJLKRGIVvObRDbTxQoyjFqDyyaT3Pn7J1jyyot51+aNBBo8cvN97WsAMkmbQjpFsVql4cTuW91zKZVrTFVji3/6UUOUqhXqjXhxn3x4L0cu62HPWIWJchnfD9E0pZU1eOC3D/MXJ2xhZ1gj2WkTd5C1nxdgmaaYKVVxPIdys3llx95x9oxPEhAxXprBVDVmo3nXC3lq7wFs0yBlJag6TmtC6gf3xgDausV86jt3Y/cPkevJxmmiNs6BL16xjkhKhld3cutdjzE6U+ayCzYz8cg9jIzPkE3a+FFAtdagM5Om5jjsGR9H1zU0VaHaaKATUS2XyaZS7Jsqtq49VanQ8Hwc1yNzqLO0bfAfEUkpCzY3XPluAG69aytJO87/q4qCG/pxjfgLlH/2v1kjMFssFNcERNiWyY4DI4zMjHHFxz9HduUiqo47p17wnBqAIAzZNz5BteFQc2Pgx1BVao0GTx8Y4aY7/sSdW/dy+lFDhGGMjO8Zq/C+r9/Frx55FoBirYrnh1QbLpZp8NCDOwDYvHQxz977DJmU/ZLXR/+/Ecd1kVKKYrWB47rUULjx05ehAJ+45i1ceOJahno7manW43ApCNi8ZpjJUonR6ekmMqxQSCf5zj1PAbDlhI1Y2QTX/9MPqYwWW7tHu8rQ5isAxO9vf5Qbf/UnTj5rPV0bTuK2R7YRhiGWZSKbu/zBqXjMvbksjudjGQoIwcrhTv7ypDV84kMXAoL3vvUklizKUW84lKpVDFUR7ZYGlFJimboQYzH2NTIzxr6RMVJ2giAIcH0fGUSYmhb3/cqoVQQUuzOiGUY2syNRhECQSyVxXY/f/eQm+vI9dJZDFGVud4A5NQB1xxVVxxWphEUoI8q1OtOVKh2FPBf/5UkYukbZcbjkLZt57zuOZbhgxQtfVTB0jTee+ypyyRTlRp1KvUHWtnlm/wF+/IP/g1v/bSuKEKLcVKB2lXeeeaxQgM0bl8cxcTrJETnJDV+9nqOXdSFUlXLdwXUd3vu2TVz+ho2MFyukLAtVqGQyGfY+t791veJYicpokdT64XlTB6ALRQSOx55nJgE4uGMsfl3RmuXQJtPlCt/9xLm8+92v4/n9+3EDCMKAoxZ386lvfIOzN6zF0lUWr1iH1dWHoii866xjhOMHbTnmmuvheb742FWf4O2fuQqA7mwWVVGo+S5Ci5t/FARythAISdR8VBQFoQiEUKg5DpGMSFs2Kcvk+88/xcYLT2fHvoNzvgnMeU7FNHSZsWLFns0GnHnkAG8+9Ug8P8BGsDzXyTnrj+OWT7+D667eEgMkqsrxrzma4d64a8r1PdAFvh9wyUd+zJ6DowRh1NY7YH3st3zx5/exZsliLjz7ZAB+9HcXs3TpMka3buWBp2NFiHyXy9+wkaVLl3H3g9vJJq0W+msbJpmExWvf+kE+eO1NZEwTBcEjn373vMkC1BsOiYTF9qd2ccxxZ/Ev928ln0mjKwqqEK1OuF8/Os7ZG9byrrOOYWRqGqHpbN09zsQj9wDwD5++DIDLLthMdz7H5372AI3pp9pyzLPrslSpcO/X76Yjm+WFfQtJPc5+REj8MCSa3fGlJAhDoihuBEsYBn4QEEYRURSSTae59+t389xvHsE0DVLHLZ3T3z2ndQCaqsi0nSCIwDaslku/Z6zC8lwnV136Wg63X2xzluc6eeuFp3C4rbBMDdizd5xSGNCRTBJEQMYmnYmJI2ZmKtLzg7bdCZO9myjk0oxOTrBz5w6OP+/82M096ige+OlPKFXKrOnNsmyom/EDRS6+5uv88dldDHV34foetqmhNePAP9y9ja6OPGkzQbFSYekZH2jxDLSrzJJ+KIoiO9JptFyWkbFJ6o0G/V1drTRoGEUM9XRz4/dux5kYAeDYJV0UfY+RSYfdzz/O4hXrOHvDWgB2P/84dddlsCOH3XF4W45dUQTphC1TdoJsOk1HOo2iKDRcF8fxyFs2UkpUoeATEkTRoQahZqOY5FCdSN11SScSdKTTzLaFO75P8Q875VyCoHN2oaFclr3FkkxZJoVMFoC0nWBkcpJASm78+Flc8Fcfxnvqd//lNf7l9t/xnq/dST6VojObperFWYBavY7TzAhUHbetXeH62G+xe14jj161jB/feCW9Rx0FwOjWrezcuYPb7trGHQ89z7MHRkkkLJb19jbH5ZCzbQxdo1Qp40Zx+rjuOuSTaQ5OTVGq1ds+DNBUVQ52dzYxoYikZVJzXPLp2ANouA6V5t8bjsOu0THCKOKwwUWcecwQrzv1SBavWNe63u7nH+eiv/kx+0cmRX36KRKFNW05bkNTZdK20VQVQ9PozmbRVY3JcgmhKRTsVKuasea7mErMeRDKiIbnxd2xIuaGqDQalGo1+vMFpIyo+z4j09P4nhd3kkay/QwAxF2Ag91d1BwPXVexdINKvUGxVsXxPN62eT2XvGUzy3OdL/re9uIk3/7e3Xzz7kdJWCa5dJqCnaTSTJsBVOsNxmaKc/6bX5rdQCGKIrlqUS8Xb3kFAOMHiuzYO869z+yj7LpYuk7aNOnIZDB1nWK9TsI0SVsmjuczUS23dv+AiJ5MjqJTZ2R8qm3vQSGTlrlUirrrUqvX6e3oIIzihpdCKh17cbUavvTpTuUo1+tUHIe661J2HZZYCc47NVZ+qysuqvn+rfeza2RMzJKotLPkM2mZTyYxDZ2kYVLzXIrVGr35uIxXNBH+qtMgZSWasQOUG3Vs02wZBEUIDk5PY1kGhUQKN/BxfZ/xUolStTqnIPicLSTbMuVwU/lLjRpLujoJpaBUq1OsVSk3d/O0rnPC6mFed/xynqxHPPqn7fz7E9uJVAVT1zGAfCpDNmlTa9QxDYOa45FN2ozMTDNZLM8LMExRFAxdx3FdCdCdy5JK2kz3WiRySZxnDlIfrzDc20MuaVOs1fGCgHzSRhGCiuO22qRHJqewDJ2ObIZqvcF4sdR29yCTSsqeXI6pcplitUZ3PkchadPwfdJ2El2Ji8Imy2VSyQRpK8He8QlGyyVyvVnMga54J909hVZ12NXEjxKmIVzPnzfKr2saGdsmCEP2T02Rtiw6MpnYzVdU/DCg7rpk7SSRjBmiyvVacwNNIKMIVdNouC4jMzN05bMkNZNyo05AxHSpwky5MmfzPycgoCYU2ZnJMl2psn9ygmwiiWmaoMSEn2XPZWjVAIe9aiXa0Yu575k93PrAdoKRCUama2RftYr8K1fQs7SHiu8zUy3HlFmmjqZqGIbGyMw0XZkMmaQ9LyrioigiZWj0duR4zdGHMdjTyeC6eFdznonRXE9GVNy4XiJpGrih3yp5TVsmhqahCEhbBqVaXUyVyiJh6Fht1iKsKIq0TZOpcpnpckWYukY6kcAJQpKWhdrcvWdrHWzNQEYRtXodvRnzuvsnAFh9/FIS+RybNiynkElz5xffNi+UvzubpeI4mLqOQFB2GwRhSCGdbvH+SSTl5nyLF9Sy6KqG2+SDgLhM2NINNEVhplRBIklaFuVqne5slmwyKdvKAFimjut7TJRKwjIMskmbuudRbjgUazXMJrNL53RAryo4ceMRXHf1Fi55y2ZWreqnVxX0qoJSqU7Wsmi4HlXPxdR0Gn7cVOT5AQdnZuiKmYLa3gjc8O6/YLpalxeeuJaPvu0U+lMaD933NGK0hOzNInuzWJZBvdZoscOmzQRFp44bhEQy5kbQVI1kIoGhqrJUq9Pw/BctnraIf1UFz/eZLleEEELO1qzbpoGuaihNQhAndCmkkqiaSqXRoOZ6JLRDjE/TW3fxzO+f48xjhvjkO07lqOU9nHTlV2W7Iv+zsX8+meTAxERMcqtpVF2H6VKFfDKJqqqt8mXX96nXHUwjJr6ZLfjRVBU3CPCCACGUOGxCYtsWlVotbizTYoB49/g4BTuBJhTZNgYAoNbs++5sAoB1x6VSroCmsvTYJRy1fgmPzxTR9jUYMuDJ3Tt4cvcOlg53kTnocXDHJCefdDgnn/MKkv0dTBeLuEFsFb0gIJdMUarU8P0QU9faXf/54i33tnau2+7axsFqwLVv3Yy1up9ELkkil8Rc1UvZdSnV6whFkLZM0maCuuvghxFCxByJ2VSaQi4NICuuSxS0F09gEMm48YWYviufSWEbeqscvB541ByHrJVs0XwdnJ5BNTQSawfoXjGEOdDFkuPX8JcnrWHr7nF+/eg4Od1ASsm1b397285zwrRiSm/XI2PHBLCO61Ku1VuU32Gz3d0PAxRFwdS0mC1KyiY5rEoURdR8FwS4UZwGTOomvpSUajV83yeXSuL7PkXXRTXmRgfm5CpeGOL5AYVUUnZk0tR8h6rvUPM8elb2MxpKRveM8pZTj+HNpx7J+VfcxBMHShyxKMv/uO9pPv+xMwH4619ti63S4g4aozNMlypkLAtfC8gmbUxDZ7rc/izBQgjGiyWWLuprAX9uEHIea7j5vBP51C//wHOeRyKXRPRkOTA+hanpWIZO0jRwPEHddQ4BRUB3Nk/D8SjV6ihtVgsdhKHAQ1qmIXs68hhCIZQSXREttz+XTKEqMb3VZLFItd4gsygHQKnRYF1/lms3H82tdz3Gb7fu4Lk9k3TmO8ikkvz0rsfbdq6dwCdwQmE0CS7i3pcAVcSZHUWJ2Y5VVSWKJHXXJWg1P8XAYBTFaUHH8RC2IPRDHECGETIM8YIANwjQVQ1d1ylVq0JT2sgDCMJQAKTsuEY7DCL8uocrIyr5BCcO93Lnla/nzaceyZs+fDNrj17BpW9cz5HLerjoDSfynk/9EoA7r3w9Jw7HaTGhaziOS6goRGHME2doKl4Y4rjtfXDGjjs+13q+v+Rz/ccu4Z1nHstHv/xLHnpqH99+70VcddgSVhoGsjeLJyN2joxScz0UIUglLGzTotpkhnB8Hz8I6CkUMFSVdqQLj6KI3kIeFUHd89FVjYbnEkYRKctCUxW8MGL/1DS7RsZQDQ1zoIt1/Vk+uWUT37ziEm696zE+97MH+Nhl53Lx+Zt4Zt8+ZBi2AMF2FNf1iJqwvBfFBCdRFJG0bUqVCkIoTJUrNDyPquNQq9cJo6hZ6NPkyogiyvU61XoDJ4jRftf3GZ0pIlQ1rg1RYtowXQikRM4VU/CctJdJCaahX1fIpPGCgEBKJqdLvOrwZdz81+dy6bHrue+Zbbz1Iz8iYZnc/a8/YGdxAmugjyvf8i6mpnbxsc/fipVJ88ULz+CstUPodoI/Pb4TgUTVNExNxw9CyrU6EbKtMwE33vJrhBDMlCvXeVHA97/1N2zb+ii/++Pz3P3Q8+x8ejdXX3Eer3/lOrKNOsUZn33jkwRhgBQKCV3H1HXCZt28oWlMV8ukEzZoCtVa4zrg+jYDwq7ryKSZLFdImQaS+NSjrB1nNWq+x1SpTLleJwxDXnPO0Xx5y6u4+PQzMKpjvPkj3+HnD2xDU1VevWE1l12wmc9/9zbCKGr3Q0GuB64rZNKYhh4zH/t+XATk+7GyhxGjU1MIRSGI4rx/IZVCU1XqrsP+8UmCKCJj20xXKtRdFySUylVy6fhzlh6DxJGEWtxsNic6MGcYQC4Z7/6eF+A0HDLJBBeduJInd+/gtX/9z7z92p8zWSxz2Akr/tN3j3/N0ZiGzle+dxeHXfxpbr7rMTasSNGfz1F3XGQQUak3SNmJtmaEebFRlAx3d4rpYoWPvvOT2P1D9HQVWDbUTw2FFWdfwyU3fh+A805dw3CzeKbcqDFZKsUNJoaOFwToqoJQVfaNj5PQ9LZrC1YURWaTNgenpmNGG92g7noYWnwISj3wGJuaie9LFHHKUcvYctwx/PrRcTa/9+/Z9P5v0n1UN4N9nXTmsvQv6+Gff3w3USRZtXSo7efa0FTSloXjeDQ8j5R2KLIu+w5O4LN6xdJWH0RfZ4End+/muf0HeHbffjoLWQqpFNPVKisWLcLSdIIwRE0arXDBaVYUFlIpTNOYs98+JxiApioyaRpMF0vkUknqMqLmeVz9rd/g+gGnnries49+Nb+45ff84fZH+YjxcfZ6DYKRKg/89mF27pkgCALWLB7i5JMO419u+wNfGp9BUxWSdgKhKUxNz9Db2UEunWKyWJ4XRmB0pkRnOsl9Tx2ke1GOnJ3iuf37ueqd5/DRt53CDd/8HR+943Y60wk0Q8cNQvLJBMVaHdO0yNqJJkmGT9pMMDY5g6nrJCwTr9Y+TVGmrtHwfKbLFZb09RBFIVJGaKqBH0XMlA+58DKKODDp8IFrv4EfhJzy+qO5+8arue2RbbznXx9mqL+PgzvGuOeBJ0gnTHbtH2n7eU7aNrqmMT4zg6pqKHYidtt1BWu4i9KT+9i0cSVHnvb+Q6HD3md45pkdrF69jI1rl/BIyWy9fs313yQazMGeCXzPA9PEDQJKlQrZZJKMbTPR7LZtCw9A0zRqrkfVdQkiiIKQMAx564WncP/3PsibLjmDnQ/uxtDjSqeH7n+O/qkqQwY8dP9z/OmR7eTSKZ7ff5DDbYVf3ng5P7zl4yzq6SZsdn9FQMVroIr54QF0ppMIRZEbVw5wwpp+vvvzPxKGIVEYsfuPj3P8eedz26/+iS/ecAWFxb2MThWxEwYGAlPXKderLes/S5WmCKi4Lm6bZQFmc/qzfequHxAQxmSfzUq/WfRf0TSe2bufV5+9np13fplbv/4dujac1OoYtAT88q6HOW5FB8ceNkAUBPKD5x7f1nOtqSrT1SrVZrm6AS0yG5kxQFdYvXoZxx97CuedfiEbsi4b1y7hyNPOwhxazSMls/WeObT60H0t2HhBgNn0KBp+wESp1OoXaRsPIPAC6qqD5wdx4U+twVkXnchnPvm3MSh23895evde+js66cik6RzMs2esQiWI2LAsT9ULqNQbTBbL/PLpMd509d+wBnjgjIf50rfuINlwqDsuuq616KPaWRRgslKjtyNH0Y+VQjcs8mmLsekE//qH57mh+dnL3nYeAB965p9RwgihaihqgBeGhJFEqGrLCEohcB237ShxXT/AazIaNTwf21QgxoUJmoddJAydIIxQgd6OAtduPpquDSe1rvHre58gYej0dVqt1yaLAUJR+NzPHmjr+W40GqiqBiAariM9O0HDdaA/S0o3KQPm0Gr68j2t73z7x3fzsOoeCoOPPeVFjwCJdJJyOEPD86jUaoRhKDzPl95cGq85MQAyEo2GJzVVoVirEQnJE797los+9gEuPOPVPPDbhwnCiLrnUBqrUapWOP2oOLa7c+teRosldF3D0DV275jgl/f9nAd++zC/v+dpbMuMi4kMnVq9QSRl25cCR8Divl72jo3zisU93PfUQaZqFcZnZmLEt1HjgZ/+hCeKgt1/fJw7t+7FD0NqQUgyDIjCWMUjKQn9ABkGBAKElEQxvtBW90ASH1/zwlZtPwyJorB17NUs3VcQRZSqVT74j7/ltEfH6V8WK8UTu/egqSpbt4+1vIW66+F4Pu3eB1D3PKHrUiqKwA8jUapUpFBVOhbHGa3/GLM/UjJbyn/ppnM57/QLGZkZa72fshNUgWRHGidpUndcfCkxNJWG67TWR1uBgM3jjEUYhnRls/R3pNjzwC4uv/wf+OYPfks2naSQTdOfz3NgeoYnDpQ42JHiQLlMby7LuiX9JHrz7Bkd5aK3fJq7797GYNZsFRapiiKCMGpLNqD/KEII9o6NM9TTzVMTNQ7OFLnqDcejqII1Q4uoNzw2X/lV/vYz3+GOh56nWK9CFBF6Ph7xqTCGGjPEOl7MGjw7bNmmBvCFv0vKOCSoOQ5qMyyohi6e79NwPVzPZ2Rqmu/+5Dd8/G9v5sprvoKmqgwU8jRcl7effwp/fG6EoR6bga5OEIJ2DgOiSOJ5vogiKb/9w3+i7nnInhSFRAyMdyZSbMi6/3vvae8z/ODr173otSV9BRqVGoVEMsYQag3Q40NCvSCc06PD55gSLCKMJOmkjecLTNMkl2xSGedsVizvw/U8LNPg0jeu52NnvZIzzn0lk5UqRyzKks3a+IoglUiQSdpMNSTZdMwFMBtTzQdplnjK179yBWrWJN2T48KzTyafTNOf0rATBiesW8m6lUN0d+ToSmUwExahANfzCP0QU9VwfY9S3Ynj/vCQEWhn8XyfhudTcz0ano+qKmiKgmge8ahb8ek+PbksPR2dnHLYICesXUU2HRc9LR1axGUXbKYzn0dZUuDiLScSRZH81De+0dbjbno/4vKL34emKCTSSaYbNWpTMduTteqMF+3yLQB1aHUrPBiZGaMv34Ny3BBius50o4bMGKQsHb/eWv/tSQl2xWuPASCftFnZnabacNk9Ok6pUUPvyvDqlcMMGbBncppXH3sY56w/jjXHX8CFZ7yachPRPufYNVgdaVzfZ/fUBCNTRQazJusXDwHIc9508rxQfoDh7k7OPnUt+7YfoG8gS+9RR9F9eBd/3D2Goaq89sQVfPRtpzA+VaTqNEAVZHqy1GpxQ4mq69SdBo7jxgdL1Brz4XhsUW80KFWrRFEkiuUyNcclaVk4vk+5VifZlcL3fUpNzv8vfPoqjlvRwehMmV1j42x5zQa6NpyEljHY9vvtnLa+m3xHhkz/+rYmRAV4/6Vn4bqeXJTP89mLt7B8VT+NSq1V+9+X7+Gnd/4IgItWrOHSTee24v7Z1wGODuOMQCGR5O+3nMWmtYuJIimPWbH8JcGr5kRuuuNPANQ8j2Xrl/Ltz7yRo5f0UKnVyWZtzt+8hCcOlDA1laXDXRhrYrDjL07YQk93np/9YXuc+1/WCZqK6UVc//6TeN3xy3GDACEEt37/nrY3AKuHh4iiSF7+ho1NgOjQSS5bTtjI6FSZNYv7+PG/PckN3/wde6eLHJiYwsomkL3ZuJIsDJgqlhibLiGlFJ7vU24qTLuL6wfC9eOad8cPxMjUNDXHickwdBVzoAuzO8XuyQn2T01z0fu/yF2PHqQ3n8EPQk5b3x07jJHO6NQ0i1es413nn4rv+PIDWza29di/8K3bMTRVHJiZ4ZlndvDlc8/iXZs3UvMOrYHHfn0737jhi3z/+ad47Ne38w/Xf4G3f+YqvvWbn7U+87DqMpAv8IP3/RUAD+2cQFEEVkJpXwPQAn+CgK987y6+/b27AUgv6uScY9fgHqjzwFO76MxkOf41R7/oO8esXcZkpcpD9+7imtOPwOpIo1kmD927ixtuuZ/Hdu0llTCFbPO2UEUInt69R/Z25Hjfte/ntru2IYRgywnxwn3dhqUs7utmpuRywRmH8+Czu7EKNol1A8jeGOtIpBJMV+tUmyzDcYwZCTkPwM8mIEgURWK2XFnoqphu1HE8n2RXHA6aA10ku1JM1arsnyxy6vp+ajWXc45Z1WIDOu3EIxBCcNsj27jsgs2kEyaf+9mDKKL9b4OwdL7wrTu48kM3sXPbdrT/oGaer3DppnNZvXoZuVcPc+mmc5ne++Iel1zC5NpPfJXLr/lHRspFAHH/48+1vwGwDENoiuBb9zzBv09M07+skzefeiTfv/c51i0ebsX0L0pF9KUY6O7kB/c/zeGLl3HySYczpUtuunsre2tVTEOnUnfafuJz2RSmrvPhD1wEwK+2H3wRiWnvUUcxvL6frdt3AvDLz16C7M22ugNnOwTNpIWYJwr/f4kLuT4iiMgO5FukH7NGYMnxa/juJ85l6+5xKp7LkkW5F6UGpZT8/H/+ia4NJ/F311+Kpioyl0617VgzG5fhBaFMFdJkD1/E/U9v5xePPs+BiQl+95Ob4lD545/jyk++h+OPPYVTzr+Cb3zkS5x3+oV88JJL6Mv3sOsP32Xi18/y8K49/OLR58kePkh25aLYtupz7wHM6SKLzz2XMjvYRX/zWO83rVjChhUprrr+VgxNiw/EtEyOO3olAOWJEnv2jlNHEgUhf3nCYRx74hL++lfb6FUFtck6B545gGZowm1jIyCEwEpaEEr55M8/DcDKs64mk05Sqzkce9gy9k0UmSmXaTguhVyaWz71V9x21za+s3c/idyhwy4axRrlrXuQihAyCOe1ARBCSM3UKRy1hGziUHdjqdHgk1s2AXDlNTeRMHU0RaGrs5POVJJtO3ehN9OBY3v/yMQj97DqrPcCCOcF5BntJKqqommqtJb3IDMG+oEy/qIMzoEZxFiVKy86lSs+/rlWPcAs6DcrP73zR3zsqk9woDhNduUiGpUaiXSSZEeaqUd24tXcOc8CzWljvaoIpFDJZm1Gm7nKN596JNf9/c85fGiAS047VOV0wy33c7BU4R1nbODSN66PY517d3HLPU9w7IlLOHG4l3v3jEI+gWZouHVHnvOmk8Uvbvl926LAbt0liiLOuPorXPnGM9A0nZ5cgeXLLJ4bLXLZea9off4fvvtbbrtrG++5/PVsvfH7POcdKu9I5JKIvhylA9MSIdo+9PmvRLcMpB+S7Er9J+V/x7ojOCItuejjP+SEtSs56fgjOG19N79+dJzv/+BOlvR040io1+t8+xtf5nNfupWG6wkl3mTabqzGUAFv77TMLSpgdqSpTVWoENKpm6QW91Jd5PKFm+/gR794kAvP2dgyBCMzY/zuJzdx41d/wdO79pJZM0D/YYf0RKs40JHGGu7Ce2o/pmngul57GoAgjGR2sINkp00llK3W3vue2UPeMNnwqrUtQtCv/uoJgBeRhN749Ydarv7rD+/i3j2jsRewtIf9T+1texAwiiKEEGL7Ezvlhz75zySTFmFaY6wWL9jZswJ27tzBmzZv4Kbb/sDZp65lywkbue6nv3qRFyB7s8ixEqqUBOH8MwDHHraKh55+VuYGC3SvGKLUOARiZhMJTlvfza13Pcb+qSIXn7+J09Z3s3jFOk7jcb7yQ0FSVdFsFbde5r2f+AahFwPB7VoQ5O+bwUxZ+IsymNDavWclpZukNq5mcvcoN37nVy1DcOfvn2D73v3Qn6XvhMMoJOL0IcSFQJOVGmbzuZHLMjFTlGION4U5cycMXcNDyvwrV9CrCkZDyT+cuRb3QJ13fvl2LNNgUWcHqqagC42942M0XI9FPd1kEhZ1x2VkappQERy7fJDPf+Q8Lv7aLwAYDSX1h3fj1p15ERef9NoN3HPHIxLiikBV19i17wA9XQUSepwSCn2fPeOTHLV8KX//12e0SEJeKP37G2x9dgdyHnoBQghSlilfeeY6Hj9YankAs7v/aeu7OfldX8PUNXoLeTRFJYhCGp7P6NQ0SwcH8AOHfSOTCOCfPnuluPKar7Qn+KsIokjKc16xiqVrl/Ot//k4WsXBXNz1nz77ybM3s3HtEq79xFf5xR+fZUlXJx++Okb7v/SbB9lbnialHzpC3d09QYWQd23e2Mo0KIqYs4I4Za4m2/MDubSjo6X8varg8MXLuPWB7ZiGjiIEVf9QGaOiqsgXNPbMWndLVXl6b1wwsXKgp3WtTauHAaSYByjwPXc8ghIbV7F3ZJSDE5MgBLaVIGVaCFXFQ5JN2mzdvpOHntrHtX/xShrFGo1ibP1vPu9Ezjt1DREwH8b8okUV/1452NXJtZuP5h3rjqDUaFBqNFq7//VfvwspJQkzXuyhomBZZmtXGhkf58BokwJdiLZV/jj8i3/2E6MVLrlgM5cet44Kh7Cbqu9SSCT5t4+8o6X8v9m2G9M0OFguc/Mt/wbEx4CvP2IJVf9Q0VuQtlid7OCSCzazc9v2OV8Lc2QAQFGEyNgJvnv5OZw43MtoKHly9w7ufWo3pq63OtsAqp6L43qoAvT/0NlkaTpTpQqP/Ps2howEvargu5efw3BPuvVvzQeJDj2KRsMRSEmlXKEW+MjZHm8vJo548MHnWrH/W4cGuPm8E3noqX383bd/g6Gq8273j6QknbTF0/sOcP3X7+K09d18cssmsokEb1ixLDaSj+0inbSbx2bPdj3GJcQSaLiemO37aPfxSyn52mffw459B1upvy+9+02t99922Gp+8L6/4sFtuzj9TZ/iF398nkQige/72KbJg0/u4J0f+hLf/vHdfPncs/j7LWdRSCSp+i6XHreOTRtXcu0nvsqtf3oOw9Db81yAE9at4L7Hn5dnbljFdVdv4cnd8am+7/nUL2m4nggjKZOmQUchj64ojM8UqTYaDHR2YSV0SuUaE6USA5mM2Fssya+++yzMRTaHL17GzXc9xk3fvRNL10V1HpUEv9C7kVLKbNKmv6ODUEqKlQqlWp1CPoPfcPjR310MwNKly/jHr/0rX/z5fQCi3Y8D+z+TfEeGmamyHOzr5PufuKD1+q13PcaNv/oTvfkM+0Ym6e0okEvG6eG9E5M0Gk7cYDTP5P2XnsUXvnW7TFkmn/+by1uvv9DlzyaT9HcW8KKQXQdG6Mhm6SsUmCqXOTAxybLBfq656nw2rl3Cg9t2sXHtEq780E3c//hzLOnqFLsmJtv3Bizt7QaQS3u75bc/c4F86Icfli+g8JaZpC1XDi+Shw0NyEzSlqqmyaHubjnU3S3TtiUVRcgm44/86rvPkg/98MPyhHUrJCDTtsV8lfdtOQFAZpO2XNzXK1cODsi+7g6paqrsTCelEELe8O6/kHd/5Uo53N0pAdnbkZt3rv//Tj547vEosZcnzztujdx7901y04blUlNVWcikpW4Zcml/n1w9NCAHu7uknbCkEEIq83Ts77/0LACZskz5tc++R37ts++Ri7riOTVNQ3blc7KvoyC78jmpqqrMZ9JyaV+v7OsoyJRlSkUREpDvv/Qs+bXPvkcevXKJBOTSvt75cQNeQNklT1i3QppNtlQhhOzJ5+SyRX1y2aI+mUnaUlMVOdTdLYf7e2VnLiMVRcjqnodb3+3pzktArhxeNN/1QCqKIrtzWblycECuHByQi/t6ZSJhSVPXEULIE9atlp3ppATkF294Fy8nEUJgJywAuWnDcjnYkZMAdsKikEnLpf19csXAIrm0v08WMmlJXFAo5/N4Z+fdNA0J0NdRQFVVuairU64aHJB9HQUJyHwmLVcNDsilfb3SNA2ZskxSMRYiVVWVgOzrKLx0v/WlQkWTlkml7sgmrZeo1OqyK5ulu5AjCiU7RkYIgoBVg4MUMgYj0zV2jY6jCkQURTKICSaEpio0n8/HhSBNw2C4M4+dsHGaTEmWruMHAbvGxnFcd3aMEhDNcwV5OcqRSxfz2M7dEsDSNeH4gSxk0vR0NNmEmzyCKcui7jjsHBnFC8J2JwX9L41A0jSoOu5sloB8Ji37CgVQwGm47BwZpSufoyubRcqIyXKFieb5lynLfNF3XzLA9iUBgSJJpe6gKEIEYSRKlRqaqtJdyDGYNRkuWGRtG0PXGS5YZLqy9BWSJE0Dzw/oT6fFFa89Rggh5rPyI6WkvyPPyt4s+axJyjRIms3z36XE1GJyzyCMeM3Rh4nZk2JervLYzt0oiiIGO3LC8YPWThn4MQiYtW1SlsVw3uCwvgx9nR1EUsr5GApJKVsUYcMdHU3vWCVhGBRSJlbCRFVVMimbdCKBpRukNK11T2a/+1LzX/zZ7qyiCDnQ2UXSivPgB6amcX2fwe4uFFUQhZJ94xO4ni9eRmtedueypDNp1OY8zp72mzZMRmdKuP7Larz/j++PnbDoSKepOQ65VApDUwmbi7551uCfdZ2+lJKyTNmdzyM0BcfxGJucJp/LkEnZyCBiplZj5s883j/3jZWGrhFFUWtnVxTRonxqWruXm0LIJgiGIuLdXokHPrvb/3c2AABSU1WCMEQIgdo8RZjmsVkvs/sjFUUgRDz3UkqEEOhq8/AbubAeFmRBFmRBFmRBFmRBFmRBFuQllf8F8gYxJDOHOroAAAAASUVORK5CYII='};
    const remasterKnightSource=/* REMASTER_KNIGHT_PNG */ '';
    const heroReferenceImages = new Map();
    const heroPoseLayout=/* HERO_POSE_LAYOUT */ {};
    const heroPoseSources={bjorn:/* BJORN_POSES_PNG */ '', agnes:/* AGNES_POSES_PNG */ ''};
    const heroPoseImages=new Map();

    async function loadHeroReferenceImages() {
      const load=(src,images,hero,width,height)=>{
        if(!src) return Promise.resolve();
        return new Promise(resolve=>{
          const image=new Image();
          image.onload=()=>{
            if(image.naturalWidth===width && image.naturalHeight===height) images.set(hero,image);
            else SafeGuard.log('WARN',`Dimensões inesperadas para a arte de ${hero}. Usando o sprite alternativo.`);
            resolve();
          };
          image.onerror=()=>{
            SafeGuard.log('WARN',`Arte de ${hero} indisponível. Usando o sprite alternativo.`);
            resolve();
          };
          image.src=src;
        });
      };
      await Promise.all(Object.entries(embeddedHeroReferences).flatMap(([hero,source])=>[
        load(hero==='bjorn'&&remasterKnightSource ? remasterKnightSource : source,heroReferenceImages,hero,256,64),
        load(heroPoseSources[hero],heroPoseImages,hero,heroPoseLayout.columns*heroPoseLayout.cell,heroPoseLayout.modes?.length*heroPoseLayout.cell)
      ]));
    }

    function spriteDirection(facing,ctx,eight=false) {
      const angle=ctx===painter?.remaster?.atlasContext ? facing-reliefYaw : facing;
      if(eight) return [0,4,2,6,3,7,1,5][((Math.round(angle/(Math.PI/4))%8)+8)%8];
      const quarter=((Math.round(angle/(Math.PI/2))%4)+4)%4;
      return [0,2,3,1][quarter];
    }

    function heroFootRatio(illustrated) {
      return illustrated ? heroPoseLayout.pivot[1]/heroPoseLayout.cell : .94;
    }

    function paintHeroEquipment(ctx,weapon,mode,index,grip,row) {
      const mirror=[1,3,5,7].includes(row);
      const [x,y,otherX,otherY,angle]=grip;
      const line=(points,color,width)=>{
        ctx.beginPath();
        ctx.moveTo(points[0][0],points[0][1]);
        for(const p of points.slice(1)) ctx.lineTo(p[0],p[1]);
        ctx.strokeStyle=color;
        ctx.lineWidth=width;
        ctx.stroke();
      };
      const shape=(points,fill,edge)=>{
        ctx.beginPath();
        ctx.moveTo(points[0][0],points[0][1]);
        for(const p of points.slice(1)) ctx.lineTo(p[0],p[1]);
        ctx.closePath();
        ctx.fillStyle=fill;
        ctx.fill();
        if(edge) {ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke();}
      };
      const ink='#41383b', gold='#d0a46a', glint='#f6e8bd';
      if(weapon==='dagger' && !['block','support','victory'].includes(mode)) {
        ctx.save();
        ctx.translate(otherX,otherY);
        ctx.scale(mirror?-1:1,1);
        ctx.rotate(-2.15);
        shape([[1,-.8],[5.7,-.8],[7.4,0],[5.6,.8],[1,.8]],'#aab9bb',ink);
        line([[1,-1.5],[1,1.5]],gold,1.1);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(mirror?-1:1,1);
      ctx.lineJoin='round';
      ctx.lineCap='round';
      if(mode==='block') {
        shape([[-5,-5.6],[-.6,-7.2],[4.8,-5.8],[5.7,-3.9],[4.7,2.5],[.2,7.2],[-4.7,3.3],[-5.6,-2.8]],'#526c6e',ink);
        shape([[-4.3,-4.9],[-.6,-6.1],[.2,-5.2],[.2,5.8],[-3.8,2.5]],'#9daea4');
        line([[-4.2,-4.9],[-.5,-6.3],[4.1,-4.9]],glint,.9);
        shape([[0,-3.7],[1.5,-.4],[0,2.7],[-1.5,-.4]],gold);
      } else if(mode==='support'||mode==='victory') {
        const lift=1+Math.sin(Math.PI*index/7);
        shape([[0,-6-lift],[2.1,-3.3-lift],[0,-.7-lift],[-2.1,-3.3-lift]],'#96c8ac',ink);
        line([[0,-5.5-lift],[.6,-4.3-lift]],glint,.85);
      } else if(weapon==='bow') {
        const draw=mode==='bow';
        const tilt=draw?([1.20,0,0,-1.18,.65,.65,-.65,-.65][row]):-.12;
        ctx.rotate(tilt);
        const dx=(otherX-x)*(mirror?-1:1),dy=otherY-y;
        const stringX=dx*Math.cos(tilt)+dy*Math.sin(tilt);
        const stringY=-dx*Math.sin(tilt)+dy*Math.cos(tilt);
        const curve=[[-2.3,-8.8],[.5,-7.1],[2,-4.15],[2.6,-1.2],[2.5,2.4],[1.1,5.9],[-2.1,8.9]];
        line(curve,ink,2.05);line(curve,'#c89d65',1.13);
        const nock=[draw&&index<=3?stringX:-.8,draw&&index<=3?stringY:0];
        line([curve[0],nock,curve[curve.length-1]],'#e8d9b2',.7);
        if(draw && index<=3) {
          line([nock,[7.2,0]],'#bd976e',1);
          shape([[8.8,0],[6.5,-1.1],[6.6,1.2]],'#c3d3ca');
        }
      } else if(weapon) {
        const strike=mode==='attack'||mode==='heavy'||mode==='special'||(mode==='field'&&index===6);
        const tilt=strike?([65,0,0,-65,32,32,-32,-32][row]):0;
        const radians=(angle+tilt)*Math.PI/180;
        ctx.rotate(radians);
        const blade=weapon==='sword'||weapon==='dagger'||weapon==='greatsword'||weapon==='special';
        if(blade) {
          const reach=weapon==='dagger'?7.2:weapon==='greatsword'||weapon==='special'?14.3:11.5;
          const dirX=Math.cos(radians)*(mirror?-1:1),dirY=Math.sin(radians);
          const length=Math.min(reach,Math.abs(((dirX>0?62:1)-x)/(dirX||.001)),
                                Math.abs(((dirY>0?62:1)-y)/(dirY||.001)));
          const half=weapon==='greatsword'||weapon==='special'?1.9:1.25;
          shape([[1,-.8],[2.6,-half],[length-2,-half+.25],[length,0],[length-2,half],[2.2,half],[1,.7]],
                weapon==='special'?'#ddd293':'#afbdc2',ink);
          line([[2.4,-.35],[length-2,-.65],[length-.7,-.12]],'#f1eee0',.78);
          line([[1.25,-2.4],[2.0,0],[1.25,2.4]],ink,1.85);
          line([[1.25,-2.3],[1.82,0],[1.25,2.3]],gold,.95);
          line([[-2.7,0],[.65,0]],'#795546',1.35);
          line([[-2.9,-.55],[-2.9,.65]],gold,1.15);
        } else {
          const length=weapon==='staff'?12:weapon==='hammer'||weapon==='axe'?10:8;
          line([[-4.2,0],[length,0]],ink,2.15);
          line([[-4.1,-.23],[length-.3,-.23]],'#b58e68',1.1);
          if(weapon==='staff') {
            shape([[length-2,-.7],[length-.3,-2.2],[length+2.1,-1.1],[length+2.6,.8],[length+.3,2],[length-1.7,1]],'#87c6be',ink);
            line([[length-.5,-1.2],[length+.7,-1.4]],glint,.8);
          } else if(weapon==='hammer') {
            shape([[length-2.2,-3.7],[length+1.2,-3.9],[length+2.25,-2.7],[length+1.85,2.9],[length-1.75,3.5]],'#8c9a9c',ink);
            line([[length-1.55,-3.05],[length+.85,-3.25]],glint,.8);
          } else if(weapon==='axe') {
            shape([[length-2.5,-.5],[length-1.2,-2.2],[length-.8,-4.2],[length+2.5,-3.5],[length+3.4,-1.2],[length+1.2,-.6],[length,.9]],'#a7b5b4',ink);
            line([[length-.35,-3.45],[length+1.8,-2.95]],glint,.8);
          } else {
            shape([[length-5,-1],[length-2,-1.9],[length+.5,-1.2],[length+1,.9],[length-.65,1.75],[length-4.5,1.2]],'#9f7959',ink);
          }
        }
      }
      ctx.restore();
    }

    function drawIllustratedHero(ctx,hero,row,mode,index,weapon,portrait=false) {
      const atlas=heroPoseImages.get(hero);
      const modeIndex=heroPoseLayout.modes?.indexOf(mode)??-1;
      if(!atlas || modeIndex<0) return false;
      const cell=heroPoseLayout.cell;
      const slot=row*8+index;
      const sx=slot*cell, sy=modeIndex*cell;
      if(portrait) {
        ctx.drawImage(atlas,sx+15,sy+9,34,35,5,-2,54,55);
      } else {
        ctx.drawImage(atlas,sx,sy,cell,cell,0,0,cell,cell);
        if(weapon || mode==='block'||mode==='support'||mode==='victory') {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0,0,cell,cell);
          ctx.clip();
          paintHeroEquipment(ctx,weapon,mode,index,heroPoseLayout.grips[hero][modeIndex][slot],row);
          ctx.restore();
        }
      }
      return true;
    }

    function drawHeroReference(ctx, image, dir, col, portrait, weapon, spriteGenerator) {
      const size = 64;
      const x = dir * size;
      if (portrait) {
        ctx.drawImage(image, x + 12, 7, 40, 39, 6, -4, 52, 51);
        return;
      }

      const attack = col === 6;
      const hurt = col === 7;
      const walking = col >= 2 && col <= 5;
      const pose = walking ? col - 2 : 0;
      const stride = [3, 0, -3, 0][pose];
      const side = dir === 1 || dir === 2;
      const facingShift = dir === 1 ? -1 : dir === 2 ? 1 : 0;
      const dx = hurt ? -2 * (facingShift || 1) : attack ? facingShift * 2 : 0;
      const dy = col === 1 || (walking && pose % 2 === 1) ? 1 : 0;
      const legStart = side ? 47 : 49;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.clip();
      if (walking && stride) {
        if (side) {
          const toe = stride * facingShift;
          ctx.drawImage(image, x + 8, legStart, 48, 64 - legStart, 8 - toe, legStart - 1, 48, 64 - legStart);
          ctx.drawImage(image, x + 8, legStart, 48, 64 - legStart, 8 + toe, legStart - 2, 48, 64 - legStart);
        } else {
          const leftY = Math.min(0, stride);
          const rightY = Math.min(0, -stride);
          ctx.drawImage(image, x, legStart, 32, size - legStart, 0, legStart + leftY, 32, size - legStart);
          ctx.drawImage(image, x + 32, legStart, 32, size - legStart, 32, legStart + rightY, 32, size - legStart);
        }
      } else {
        ctx.drawImage(image, x, legStart, size, size - legStart, dx, legStart, size, size - legStart);
      }

      ctx.drawImage(image, x, 0, size, legStart + 2, dx, dy, size, legStart + 2);
      if (weapon && (attack || weapon !== 'sword')) {
        ctx.save();
        if (dir === 1) {
          ctx.translate(size, 0);
          ctx.scale(-1, 1);
        }
        spriteGenerator._drawWeapon(ctx, weapon === 'special' ? 'greatsword' : weapon, 37, 68, attack);
        ctx.restore();
      }
      if (hurt) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = '#b0442c66';
        ctx.fillRect(0, 0, size, size);
      }
      ctx.restore();
    }

    const pixelIcons = {
      potion: [
        '................', '......gggg......', '......gbbg......', '......gwwg......',
        '......gwwg......', '.....gwwwwg.....', '....gwcccrrg....', '...gwccccrrrg...',
        '...gwcrrrhhhg...', '...gcrrrrhhhg...', '...gcrrrhhhgg...', '....gcrhhhgg....',
        '.....gggggg.....', '................', '................', '................'
      ],
      mana: [
        '................', '.......a........', '.......aa.......', '......asta......',
        '.....astta......', '....astttta.....', '....astttttaa...', '...astttrttta...',
        '...astttrttta...', '...asttrrttaa...', '....attrrrta....', '.....aaaaaa.....',
        '................', '................', '................', '................'
      ],
      ghost: [
        '................', '.....aaa........', '....atttta......', '...atssstta.....',
        '...attasata.....', '..atttasataa....', '..atttttttaa....', '..atttttttta....',
        '..atttttttta....', '..atatatatta....', '..aa.a.a.aa.....', '................',
        '................', '................', '................', '................'
      ],
      food: [
        '................', '......oooo......', '....ooyyyyo.....', '...oyyyyyyyo....',
        '..oyyyoyyyyyo...', '..oyyoyyoyyyo...', '..oyyyyyoyyyo...', '..oyoooyyyyo....',
        '...ooyyyyyo.....', '....oooooo......', '................', '................',
        '................', '................', '................', '................'
      ],
      skill: [
        '................', '..........t.....', '.........tst....', '......t.t.t.....',
        '.....tst...tt...', '...tt.t.stss....', '..tsststssst....', '...tsstssst.....',
        '.....tssst......', '......tst.......', '.......t........', '................',
        '................', '................', '................', '................'
      ],
      guard: [
        '................', '...oooooooo.....', '...oyyyyyyo.....', '...oytttyyo.....',
        '...oytsttyo.....', '...oytsttyo.....', '...oytsttyo.....', '....oyttyo......',
        '.....oyyo.......', '......oo........', '................', '................',
        '................', '................', '................', '................'
      ],
      dodge: [
        '................', '.........tt.....', '.......tssst....', '.........tst....',
        '....ttttttt.....', '.....ttttt......', '..........tt....', '..tttt...tst....',
        '.......tttt.....', '................', '................', '................',
        '................', '................', '................', '................'
      ],
      attack: [
        '................', '...........t....', '..........ts....', '.........tst....',
        '........tst.....', '.......tst......', '......tst.......', '....otst........',
        '....yot.........', '.....yo.........', '....oyyo........', '...oy...........',
        '...oo...........', '................', '................', '................'
      ],
      interact: [
        '................', '...gggggggg.....', '..gyyyyyyyyg....', '..gyyoyoyoyg....',
        '..gyyyyyyyyg....', '...gggggyyg.....', '........gg......', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................'
      ]
    };

    function paintHUDIcons() {
      const palette = {
        a: '#17363e', g: '#30251f', b: '#9a7348', w: '#f5e6b6', c: '#ff9777', r: '#e9584d',
        h: '#802e3e', t: '#70b3bc', s: '#d8f4e1', o: '#9c633d', y: '#ffce76'
      };
      document.querySelectorAll('canvas[data-pixel-icon]').forEach(canvas => {
        const matrix = pixelIcons[canvas.dataset.pixelIcon];
        const ctx = canvas.getContext('2d');
        matrix.forEach((line, y) => [...line].forEach((key, x) => {
          if (key === '.') return;
          ctx.fillStyle = palette[key];
          ctx.fillRect(x, y + 1, 1, 1);
        }));
      });
    }

    class SpriteGenerator {
      constructor() {
        this.sheetCache = new Map();
      }

      getPreset(type) {
        const presets = {
          bjorn: {
            skin: '#f2c19c', hair: '#3b2416', hairDark: '#21120a', hairStyle: 'spiky',
            armor: '#f0f3ee', trim: '#1f6e43', pauldron: '#1f6e43', goldTrim: '#e5b94c',
            cloak: '#1f6e43', cloakDark: '#14492c', pants: '#25262b', boots: '#3a2417',
            weapon: 'sword', emblem: 'ifpi'
          },
          agnes: {
            skin: '#f5cbb0', hair: '#382114', hairDark: '#1e1009', hairStyle: 'long',
            armor: '#f2f5f0', trim: '#1f6e43', pauldron: '#1f6e43', goldTrim: '#e5b94c',
            cloak: '#1f6e43', cloakDark: '#14492c', pants: '#25262b', boots: '#322219',
            weapon: 'sword', emblem: 'ifpi'
          },
          npc_elder: {
            skin: '#edd0bc', hair: '#e2e8f0', hairDark: '#94a3b8', beard: '#e2e8f0',
            armor: '#5b3e7a', trim: '#d4af37', pants: '#3b2a52', boots: '#4a3222', weapon: 'staff'
          },
          npc_miller: {
            skin:'#b87f65', hair:'#573547', hairDark:'#35233b', hairStyle:'long',
            armor:'#a45364', trim:'#efd7a2', pants:'#6b3f58', boots:'#493040', accessory:'apron'
          },
          npc_porter: {
            skin:'#d4a17b', hair:'#554053', hairDark:'#30293c',
            armor:'#426788', trim:'#b8ddcc', pants:'#414d6a', boots:'#393043', accessory:'bandana'
          },
          npc_scribe: {
            skin:'#edd1b1', hair:'#9c6949', hairDark:'#5a3e42', hairStyle:'long',
            armor:'#435d8c', trim:'#d5bb85', cloak:'#65517b', cloakDark:'#483e62',
            pants:'#4f425b', boots:'#3b3145', accessory:'folio'
          },
          npc_weaver: {
            skin:'#c98670', hair:'#56324f', hairDark:'#30243b', hairStyle:'long',
            armor:'#a75179', trim:'#f0a27b', cloak:'#62395f', cloakDark:'#4b3157',
            pants:'#563758', boots:'#3d3045', accessory:'spool'
          },
          npc_blacksmith: {
            skin: '#e2ad8d', hair: '#3b281c', hairDark: '#21150e', beard: '#3b281c',
            armor: '#593a27', trim: '#3d271a', pants: '#2f353b', boots: '#291d15', weapon: 'hammer'
          },
          npc_merchant: {
            skin: '#f7d3ba', hair: '#b55239', hairDark: '#7a311f',
            armor: '#2b6cb0', trim: '#e5b94c', pants: '#4a3525', boots: '#5c3a21'
          },
          npc_alchemist: {
            skin: '#f5d0c5', hair: '#6b46c1', hairDark: '#44337a', hairStyle: 'long',
            armor: '#319795', trim: '#81e6d9', cloak: '#234e52', cloakDark: '#1d4044',
            pants: '#285e61', boots: '#2c353d', weapon: 'staff'
          },
          npc_guard: {
            skin: '#eec2a4', hair: '#8c6239', hairDark: '#593b1f',
            armor: '#637381', trim: '#919eab', pauldron: '#7a8b99',
            pants: '#2c353d', boots: '#3b281c', weapon: 'sword', shield: true
          },
          npc_knight_royal: {
            skin: '#f0c8a8', hair: '#d4a235', hairDark: '#8c6614',
            armor: '#cbd5e1', trim: '#1d4ed8', pauldron: '#eab308', goldTrim: '#fde047',
            cloak: '#1e3a8a', cloakDark: '#172554', pants: '#334155', boots: '#1e293b',
            weapon: 'greatsword', shield: true
          },
          npc_adventurer: {
            skin: '#f2c6a7', hair: '#c98a36', hairDark: '#875719',
            armor: '#38764b', trim: '#8c5a32', cloak: '#6e472b', cloakDark: '#472c18',
            pants: '#4a3b2c', boots: '#593820', weapon: 'bow'
          },
          npc_farmer: {
            skin: '#e8b892', hair: '#5c3d24', hairDark: '#362212', beard: '#5c3d24',
            armor: '#8c6239', trim: '#527942', pants: '#3e5c34', boots: '#3b2618'
          },
          npc_family_wife: {
            skin: '#f5cbb0', hair: '#4a2e1b', hairDark: '#29180d', hairStyle: 'long',
            armor: '#c96a5b', trim: '#f2e8d5', pants: '#6e472b', boots: '#4a3222'
          },
          npc_family_child: {
            skin: '#f5cbb0', hair: '#5c3d24', hairDark: '#362212', hairStyle: 'spiky',
            armor: '#5b8c5a', trim: '#f2e8d5', pants: '#4a3525', boots: '#3b2618'
          },
          npc_baker: {
            skin: '#f2c6a7', hair: '#7c4d2b', hairDark: '#4a2c16',
            armor: '#f8fafc', trim: '#d97706', pants: '#57534e', boots: '#44403c'
          },
          npc_bard: {
            skin: '#f5cbb0', hair: '#9333ea', hairDark: '#581c87', hairStyle: 'spiky',
            armor: '#be185d', trim: '#fde047', cloak: '#831843', cloakDark: '#500724',
            pants: '#312e81', boots: '#3b2618', weapon: 'staff'
          },
          ghost_knight: {
            skin: '#b8f2ff', hair: '#72d6ff', hairDark: '#3898c9',
            armor: '#80d8ff', trim: '#40c4ff', pauldron: '#b3e5fc',
            cloak: '#0288d1', cloakDark: '#01579b', pants: '#266785', boots: '#1b4f66',
            weapon: 'greatsword', shield: true, eye: '#ffffff'
          },
          ghost_king: {
            crown: true, skin: '#90e0ef', hairDark: '#0077b6',
            armor: '#1e293b', trim: '#38bdf8', pauldron: '#0284c7', goldTrim: '#64dfdf',
            cloak: '#0f172a', cloakDark: '#020617', pants: '#1e293b', boots: '#0f172a',
            weapon: 'greatsword', shield: true, eye: '#ff4d6d'
          },
          goblin: {
            goblin: true, skin: '#659c46', hair: '#355423', hairDark: '#213615',
            eye: '#ff4d4d', armor: '#6e4b32', pants: '#4a3222', boots: '#3b2618', weapon: 'club'
          },
          goblin_archer: {
            goblin: true, skin: '#73ab52', hair: '#43692c', hairDark: '#263d18',
            eye: '#ffd166', armor: '#4f5d38', cloak: '#384526', cloakDark: '#242e18',
            pants: '#3d3124', boots: '#2e2318', weapon: 'bow'
          },
          goblin_warrior: {
            goblin: true, skin: '#518536', hair: '#29421b', hairDark: '#18290f',
            eye: '#ff9f1c', armor: '#5c6670', trim: '#8c3b32', pauldron: '#6e7882',
            pants: '#3a3f45', boots: '#2b241e', weapon: 'axe', shield: true
          },
          goblin_king: {
            goblin: true, crown: true, skin: '#3f7327', hairDark: '#19300e',
            eye: '#ff2a2a', armor: '#383e47', trim: '#e5b94c', pauldron: '#d4a235',
            cloak: '#8c1d1d', cloakDark: '#570e0e', pants: '#26292e', boots: '#422817',
            weapon: 'greatsword'
          },
          skeleton_wraith: {
            skin: '#e2e8f0', hairDark: '#94a3b8', eye: '#a855f7',
            armor: '#334155', trim: '#7e22ce', cloak: '#3b0764', cloakDark: '#1e1b4b',
            pants: '#1e293b', boots: '#0f172a', weapon: 'dagger'
          },
          swamp_beast: {
            goblin: true, skin: '#3f6212', hair: '#1a2e05', hairDark: '#1a2e05',
            eye: '#bef264', armor: '#365314', trim: '#65a30d',
            pants: '#1a2e05', boots: '#14532d', weapon: 'club'
          },
          crystal_golem: {
            skin: '#a5f3fc', hairDark: '#0891b2', eye: '#f43f5e',
            armor: '#475569', trim: '#22d3ee', pauldron: '#64748b',
            pants: '#334155', boots: '#1e293b', weapon: 'hammer'
          },
          frost_yeti: {
            skin: '#bae6fd', hair: '#f8fafc', hairDark: '#cbd5e1', eye: '#0284c7',
            armor: '#e0f2fe', trim: '#38bdf8', pauldron: '#f1f5f9',
            pants: '#cbd5e1', boots: '#64748b', weapon: 'club'
          },
          dragon_knight: {
            crown: true, skin: '#fca5a5', hairDark: '#7f1d1d', eye: '#fde047',
            armor: '#7f1d1d', trim: '#f97316', pauldron: '#991b1b', goldTrim: '#facc15',
            cloak: '#450a0a', cloakDark: '#1c0404', pants: '#292524', boots: '#1c1917',
            weapon: 'greatsword', shield: true
          }
        };
        return presets[type] || presets.bjorn;
      }

      drawFrame(ctx, type, dir, col, isPortrait = false, weaponOverride = null) {
        if(drawIllustratedHero(ctx,type,dir,'field',col,weaponOverride,isPortrait)) return;
        const heroImage = heroReferenceImages.get(type);
        if (heroImage) {
          drawHeroReference(ctx, heroImage, dir, col, isPortrait, weaponOverride, this);
          return;
        }
        const cfg = this.getPreset(type);
        const activeWeapon = weaponOverride || cfg.weapon;
        const isHurt = col === 7;
        const isAttack = col === 6;
        const walkPhase = col >= 2 && col <= 5 ? col - 2 : -1;
        const idlePhase = col === 1 ? 1 : 0;

        let bobY = 0;
        if (idlePhase === 1) bobY = 1;
        if (walkPhase === 0 || walkPhase === 2) bobY = -2;
        if (walkPhase === 1 || walkPhase === 3) bobY = 1;
        if (isAttack) bobY = -1;

        if (!isPortrait) {
          ctx.fillStyle = 'rgba(8, 12, 8, 0.42)';
          ctx.beginPath();
          ctx.ellipse(32, 58, 11, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        if (isHurt && !isPortrait) ctx.translate(dir === 1 ? 3 : -3, 2);

        const cx = 32;
        const baseY = 56 + bobY;
        const flipX = dir === 2;
        if (flipX) {
          ctx.translate(cx * 2, 0);
          ctx.scale(-1, 1);
        }

        const sideView = dir === 1 || dir === 2;
        const backView = dir === 3;

        if (cfg.hairStyle === 'long' && !backView) {
          const wLong = sideView ? 12 : 20;
          const xLong = sideView ? cx - 4 : cx - 10;
          this._rect(ctx, xLong, baseY - 36, wLong, 24, cfg.hairDark, '#14110e');
        }

        if (cfg.cloak && !backView) {
          this._rect(ctx, cx - 10, baseY - 26, 20, 18, cfg.cloakDark, '#14110e');
          if (cfg.goldTrim) {
            ctx.fillStyle = cfg.goldTrim;
            ctx.fillRect(cx - 10, baseY - 9, 20, 1.5);
          }
        }

        const lOff = walkPhase === 0 ? -3 : walkPhase === 2 ? 3 : 0;
        const rOff = walkPhase === 0 ? 3 : walkPhase === 2 ? -3 : 0;
        if (sideView) {
          this._rect(ctx, cx - 3 + rOff, baseY - 11, 5, 7, cfg.pants, '#14110e');
          this._rect(ctx, cx - 4 + rOff, baseY - 5, 6, 5, cfg.boots, '#14110e');
          this._rect(ctx, cx - 2 + lOff, baseY - 11, 5, 7, cfg.pants, '#14110e');
          this._rect(ctx, cx - 3 + lOff, baseY - 5, 6, 5, cfg.boots, '#14110e');
        } else {
          this._rect(ctx, cx - 7, baseY - 11 + Math.min(0, lOff), 5, 7, cfg.pants, '#14110e');
          this._rect(ctx, cx - 7, baseY - 5 + Math.min(0, lOff), 6, 5, cfg.boots, '#14110e');
          this._rect(ctx, cx + 2, baseY - 11 + Math.min(0, rOff), 5, 7, cfg.pants, '#14110e');
          this._rect(ctx, cx + 1, baseY - 5 + Math.min(0, rOff), 6, 5, cfg.boots, '#14110e');
        }

        const tw = sideView ? 12 : 16;
        const tx = cx - tw / 2;
        this._rect(ctx, tx, baseY - 26, tw, 16, cfg.armor, '#14110e');
        if (cfg.trim) this._rect(ctx, tx + 2, baseY - 24, tw - 4, 9, cfg.trim, null);

        if (cfg.emblem === 'ifpi' && !backView) {
          this._rect(ctx, cx - 3, baseY - 22, 6, 7, '#ffffff', '#1f6e43');
          ctx.fillStyle = '#1f8a4c';
          ctx.fillRect(cx - 2, baseY - 20, 1.5, 1.5);
          ctx.fillRect(cx, baseY - 20, 1.5, 1.5);
          ctx.fillRect(cx - 2, baseY - 18, 1.5, 1.5);
          ctx.fillStyle = '#d93829';
          ctx.fillRect(cx - 2, baseY - 21.5, 1.5, 1.5);
        }

        this._rect(ctx, tx, baseY - 13, tw, 3, '#4a2e1b', '#14110e');
        if (!backView) {
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(cx - 2, baseY - 13, 4, 3);
        }

        if (cfg.cloak && backView) {
          this._rect(ctx, cx - 10, baseY - 26, 20, 19, cfg.cloak, '#14110e');
          if (cfg.goldTrim) {
            ctx.fillStyle = cfg.goldTrim;
            ctx.fillRect(cx - 10, baseY - 8, 20, 1.5);
          }
          if (cfg.emblem === 'ifpi') {
            this._rect(ctx, cx - 5, baseY - 23, 10, 11, '#f4f6f3', '#1f6e43');
            ctx.fillStyle = '#1f8a4c';
            ctx.fillRect(cx - 3.5, baseY - 20, 2, 2);
            ctx.fillRect(cx - 1, baseY - 20, 2, 2);
            ctx.fillRect(cx + 1.5, baseY - 20, 2, 2);
            ctx.fillRect(cx - 3.5, baseY - 17.5, 2, 2);
            ctx.fillRect(cx - 1, baseY - 17.5, 2, 2);
            ctx.fillRect(cx - 3.5, baseY - 15, 2, 2);
            ctx.fillStyle = '#d93829';
            ctx.fillRect(cx - 3.5, baseY - 22, 2, 2);
            ctx.fillStyle = '#14492c';
            ctx.font = 'bold 4px sans-serif';
            ctx.fillText('IFPI', cx - 4.2, baseY - 12.6);
          }
        }

        if (cfg.pauldron) {
          if (sideView) {
            this._rect(ctx, cx - 5, baseY - 27, 9, 6, cfg.pauldron, '#14110e');
          } else {
            this._rect(ctx, cx - 11, baseY - 27, 6, 6, cfg.pauldron, '#14110e');
            this._rect(ctx, cx + 5, baseY - 27, 6, 6, cfg.pauldron, '#14110e');
          }
        }

        if (cfg.shield && !backView) {
          const sx = sideView ? cx + 2 : cx - 14;
          this._rect(ctx, sx, baseY - 22, 7, 9, '#6a7885', '#14110e');
          ctx.fillStyle = '#d4a843';
          ctx.fillRect(sx + 1, baseY - 21, 5, 7);
        }

        if (activeWeapon) this._drawWeapon(ctx, activeWeapon, cx, baseY, isAttack);

        const headY = baseY - 40;
        this._rect(ctx, cx - 7, headY, 14, 13, cfg.skin, '#14110e');

        if (cfg.goblin) {
          this._rect(ctx, cx - 11, headY + 4, 4, 3, cfg.skin, '#14110e');
          this._rect(ctx, cx + 7, headY + 4, 4, 3, cfg.skin, '#14110e');
        }

        if (!backView) {
          const ex = sideView ? -2 : 0;
          ctx.fillStyle = '#14110f';
          if (!sideView) {
            ctx.fillRect(cx - 4, headY + 6, 2.5, 3.5);
            ctx.fillRect(cx + 2, headY + 6, 2.5, 3.5);
            ctx.fillStyle = cfg.eye || '#ffffff';
            ctx.fillRect(cx - 4, headY + 6, 1.2, 1.2);
            ctx.fillRect(cx + 2, headY + 6, 1.2, 1.2);
          } else {
            ctx.fillRect(cx - 5 + ex, headY + 6, 2.5, 3.5);
            ctx.fillStyle = cfg.eye || '#ffffff';
            ctx.fillRect(cx - 5 + ex, headY + 6, 1.2, 1.2);
          }
        }

        if (cfg.crown) {
          this._rect(ctx, cx - 7, headY - 4, 14, 5, '#ffd166', '#14110e');
          ctx.fillStyle = '#d93636';
          ctx.fillRect(cx - 1, headY - 3, 2, 2);
        } else if (cfg.hairStyle === 'spiky') {
          this._rect(ctx, cx - 8, headY - 5, 16, 7, cfg.hair, '#14110e');
          ctx.fillStyle = cfg.hair;
          ctx.fillRect(cx - 9, headY - 7, 4, 4);
          ctx.fillRect(cx - 4, headY - 8, 4, 4);
          ctx.fillRect(cx + 1, headY - 8, 4, 4);
          ctx.fillRect(cx + 6, headY - 6, 4, 4);
          if (!backView) {
            ctx.fillRect(cx - 6, headY + 1, 3, 3);
            ctx.fillRect(cx - 1, headY + 1, 3, 3);
            ctx.fillRect(cx + 3, headY + 1, 3, 3);
          } else {
            this._rect(ctx, cx - 8, headY - 2, 16, 10, cfg.hair, '#14110e');
          }
        } else if (cfg.hairStyle === 'long') {
          this._rect(ctx, cx - 8, headY - 4, 16, 6, cfg.hair, '#14110e');
          if (!backView) {
            ctx.fillStyle = cfg.hair;
            ctx.fillRect(cx - 7, headY + 2, 3, 4);
            ctx.fillRect(cx - 1.5, headY + 2, 3, 4);
            ctx.fillRect(cx + 4, headY + 2, 3, 4);
            this._rect(ctx, cx - 9, headY + 1, 3, 12, cfg.hair, '#14110e');
            this._rect(ctx, cx + 6, headY + 1, 3, 12, cfg.hair, '#14110e');
          } else {
            this._rect(ctx, cx - 9, headY - 2, 18, 22, cfg.hair, '#14110e');
          }
          if (cfg.emblem === 'ifpi') {
            ctx.fillStyle = '#1f8a4c';
            ctx.fillRect(cx - 9, headY - 4, 4, 3);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cx - 11, headY - 3, 3, 2);
          }
        } else if (cfg.hair) {
          this._rect(ctx, cx - 8, headY - 4, 16, 6, cfg.hair, '#14110e');
          if (!backView) {
            ctx.fillStyle = cfg.hair;
            ctx.fillRect(cx - 7, headY + 2, 3, 3);
            ctx.fillRect(cx - 1, headY + 2, 3, 3);
            ctx.fillRect(cx + 4, headY + 2, 3, 3);
          } else {
            this._rect(ctx, cx - 8, headY + 1, 16, 9, cfg.hair, '#14110e');
          }
        }

        if(cfg.accessory){
          if(cfg.accessory==='bandana'){
            this._rect(ctx,cx-9,headY-4,18,4,'#cf856c','#493347');
            this._rect(ctx,cx+6,headY,4,7,'#ad6168',null);
          }else if(!backView && cfg.accessory==='apron'){
            this._rect(ctx,cx-5,baseY-22,10,10,'#efc68c','#805866');
            this._rect(ctx,cx-2,baseY-18,5,4,'#c88870',null);
          }else if(!backView && cfg.accessory==='folio'){
            this._rect(ctx,cx+6,baseY-21,7,9,'#d1ab77','#513c55');
            this._rect(ctx,cx+7,baseY-18,5,2,'#f2daad',null);
          }else if(!backView && cfg.accessory==='spool'){
            this._rect(ctx,cx+7,baseY-21,6,7,'#e49d8d','#65385b');
            this._rect(ctx,cx+8,baseY-19,4,2,'#f5beab',null);
          }
        }
        if (cfg.beard && !backView) {
          this._rect(ctx, cx - 5, headY + 10, 10, 6, cfg.beard, '#14110e');
        }

        if (isHurt) {
          ctx.fillStyle = 'rgba(235, 50, 50, 0.38)';
          ctx.fillRect(cx - 12, headY - 5, 24, 44);
        }
        ctx.restore();
      }

      _drawWeapon(ctx, weapon, cx, baseY, isAttack) {
        if (weapon === 'sword' || weapon === 'special') {
          if (isAttack) {
            this._rect(ctx, cx - 18, baseY - 19, 16, 3, weapon === 'special' ? '#ff9f1c' : '#e6eef8', '#1b263b');
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(cx - 3, baseY - 21, 2, 7);
          } else {
            this._rect(ctx, cx + 8, baseY - 29, 3, 14, weapon === 'special' ? '#ff9f1c' : '#dce6f2', '#1b263b');
            ctx.fillStyle = '#ffd166';
            ctx.fillRect(cx + 6, baseY - 16, 7, 2);
          }
        } else if (weapon === 'dagger') {
          if (isAttack) {
            this._rect(ctx, cx - 14, baseY - 18, 10, 2.5, '#cbd5e1', '#14110e');
            this._rect(ctx, cx + 8, baseY - 16, 9, 2.5, '#cbd5e1', '#14110e');
          } else {
            this._rect(ctx, cx + 8, baseY - 23, 2.5, 8, '#cbd5e1', '#14110e');
            this._rect(ctx, cx - 10, baseY - 23, 2.5, 8, '#cbd5e1', '#14110e');
          }
        } else if (weapon === 'axe') {
          if (isAttack) {
            this._rect(ctx, cx - 17, baseY - 19, 15, 3, '#78350f', '#14110e');
            this._rect(ctx, cx - 18, baseY - 24, 6, 10, '#94a3b8', '#14110e');
          } else {
            this._rect(ctx, cx + 8, baseY - 30, 3, 16, '#78350f', '#14110e');
            this._rect(ctx, cx + 5, baseY - 31, 8, 7, '#94a3b8', '#14110e');
          }
        } else if (weapon === 'club') {
          const off = isAttack ? -8 : 0;
          this._rect(ctx, cx + 7 + off, baseY - 26, 4, 12, '#7c5332', '#14110e');
        } else if (weapon === 'greatsword') {
          const off = isAttack ? -13 : 0;
          this._rect(ctx, cx + 7 + off, baseY - 33, 4, 19, '#b8c4d0', '#14110e');
          ctx.fillStyle = '#c94a38';
          ctx.fillRect(cx + 5 + off, baseY - 15, 8, 2);
        } else if (weapon === 'bow') {
          ctx.strokeStyle = '#a16207';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cx + 6, baseY - 19, 9, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
          if (isAttack) {
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(cx + 4, baseY - 20, 12, 2);
          }
        } else if (weapon === 'hammer') {
          this._rect(ctx, cx + 8, baseY - 25, 3, 12, '#6e472b', '#14110e');
          this._rect(ctx, cx + 5, baseY - 28, 8, 5, '#5a6572', '#14110e');
        } else if (weapon === 'staff') {
          const off = isAttack ? -5 : 0;
          this._rect(ctx, cx + 8 + off, baseY - 31, 2.5, 20, '#8a5a36', '#14110e');
          ctx.fillStyle = isAttack ? '#c084fc' : '#38bdf8';
          ctx.fillRect(cx + 6.5 + off, baseY - 34, 5, 5);
        }
      }

      getSheet(type, weaponOverride = null) {
        const cacheKey = weaponOverride ? `${type}_${weaponOverride}` : type;
        const cached=this.sheetCache.get(cacheKey);
        const source=heroPoseImages.get(type)||heroReferenceImages.get(type);
        if (cached && cached.heroSource===source) return cached;
        const frame = 64, cols = 8, rows = heroPoseImages.has(type)?heroPoseLayout.directions.length:4;
        const canvas = document.createElement('canvas');
        canvas.width = frame * cols;
        canvas.height = frame * rows;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            ctx.save();
            ctx.translate(c * frame, r * frame);
            this.drawFrame(ctx, type, r, c, false, weaponOverride);
            ctx.restore();
          }
        }

        if(source) canvas.heroSource=source;
        if(heroPoseImages.has(type)) canvas.illustratedHero=type;
        this.sheetCache.set(cacheKey, canvas);
        return canvas;
      }

      renderPortraitToCanvas(canvas, type, weaponOverride = null) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#2e2319');
        grad.addColorStop(1, '#16100b');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.scale(canvas.width / 64, canvas.height / 64);
        ctx.translate(0, 4);
        this.drawFrame(ctx, type, 0, 0, true, weaponOverride);
        ctx.restore();
      }

      _rect(ctx, x, y, w, h, fill, outline) {
        if (outline) {
          ctx.fillStyle = outline;
          ctx.fillRect(Math.round(x - 1), Math.round(y - 1), Math.round(w + 2), Math.round(h + 2));
        }
        ctx.fillStyle = fill;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      }
    }

    class SpriteEntity {
      constructor(sheet, size = 2.45, spectral = false) {
        this.sheet = sheet;
        this.size = size;
        this.spectral = spectral;
        this.visible = true;
        this.facing = 0;
        this.state = 'idle';
        this.timer = 0;
        this.lockTimer = 0;
      }

      setState(state, duration = 0) {
        if (this.state === 'dead' && state !== 'idle') return;
        if (this.lockTimer > 0 && (state === 'walk' || state === 'idle')) return;
        if (this.state !== state) this.timer = 0;
        this.state = state;
        if (duration > 0) this.lockTimer = duration;
      }

      update(dt) {
        this.timer += dt;
        if (!this.lockTimer) return;
        this.lockTimer = Math.max(0, this.lockTimer - dt);
        if (!this.lockTimer && this.state !== 'dead') this.setState('idle');
      }

      draw(ctx, x, y, pixelsPerUnit, swimming = false, lifePose = 0, living = false, inBattle = false) {
        const row=spriteDirection(this.facing,ctx,Boolean(this.sheet.illustratedHero));
        const col = this.state === 'ready' ? (this.timer<.12?0:this.timer<.29?1:3)
          : this.state === 'dodge' ? [2,4,5][Math.min(2,Math.floor(this.timer*13))]
          : this.state === 'cast' ? [1,6,6,3][Math.min(3,Math.floor(this.timer*12))]
          : this.state === 'walk' ? 2 + Math.floor(this.timer * 9) % 4
          : this.residentArt && this.state === 'work' ? (Math.floor(this.timer*3)%2 ? 7 : 0)
          : this.residentArt && this.state === 'gesture' ? (Math.floor(this.timer*4)%3<2 ? 6 : 0)
          : this.state === 'attack' ? (this.timer<.05?1:this.timer<.165?6:3)
          : this.state === 'hurt' || this.state === 'dead' ? 7
          : this.state === 'dance' ? [0, 6, 1, 6][Math.floor(this.timer * 7) % 4]
          : living && this.state==='idle' ? (lifePose===2 && this.castFrame ? 1 : lifePose===3 ? 6 : 0)
          : Math.floor(this.timer * 2.1) % 2;
        const size = Math.round(this.size * pixelsPerUnit);
        const height = this.state === 'dead' ? Math.round(size * 0.34) : size;
        const dstX = Math.round(x - size * 0.5);
        const footRatio=heroFootRatio(this.sheet.illustratedHero);
        const dstY = Math.round(y - height * footRatio - (this.state === 'dance' && col === 6 ? 2 : 0));
        ctx.save();
        ctx.globalAlpha *= this.spectral ? 0.83 : 1;
        if (swimming) {
          ctx.beginPath();
          ctx.rect(dstX, dstY, size, height - Math.round(size * 0.18));
          ctx.clip();
        }
        if(this.castFrame) {
          const [sx,sy]=this.castFrame;
          const w=Math.round(size*.84),h=Math.round(height*.87);
          const left=Math.round(x-w/2),top=dstY+height-h;
          if((lifePose===1 || inBattle&&this.state==='idle'&&Math.floor(this.timer*3)%4===2) && !swimming && h>25) drawBreathingSprite(ctx,this.sheet,sx+col*castFrameWidth,sy+row*castFrameHeight,castFrameWidth,castFrameHeight,left,top,w,h,29);
          else ctx.drawImage(this.sheet,sx+col*castFrameWidth,sy+row*castFrameHeight,castFrameWidth,castFrameHeight,left,top,w,h);
        } else {
          if(lifePose===1 && !swimming && height>25) drawBreathingSprite(ctx,this.sheet,64*col,64*row,64,64,dstX,dstY,size,height,35);
          else ctx.drawImage(this.sheet,64*col,64*row,64,64,dstX,dstY,size,height);
          if(lifePose===2 && !swimming && this.heroEyes && row<4) drawHeroBlink(ctx,this.heroEyes,row,dstX,dstY,size);
        }
        ctx.restore();
      }
    }

    /* =========================================================================
     * 2. MOTOR DE ÁUDIO PROCEDURAL (REGIÕES, FESTIVAL, ARMAS, CHUVA & DISCOVERY)
     * ========================================================================= */
