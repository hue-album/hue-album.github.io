// 02 — an iris in cast glass. The album renderer owns the only GL context.
// All pose changes use the media clock, so a seek reproduces the same bloom.
(() => {
  'use strict';
  // 02.mp3, 10 ms hops. Seconds, strength, estimated harmonic hold. Words from LRC + four repeated phrases.
const irisNotes = {
  pulse:[[22.23,.24],[22.7,1.0],[23.18,.93],[23.65,.88],[24.11,.28],[24.44,1.0],[24.76,.23],[25.24,.99],[25.7,.85],[26.02,.27],[26.33,.99],[26.95,.97],[27.45,1.0],[27.76,.94],[28.07,.89],[28.85,.94],[29.18,.26],[29.47,.98],[29.81,.23],[30.28,.99],[30.58,.86],[31.22,.92],[32.0,1.0],[32.31,.99],[32.81,.96],[33.28,.94],[33.61,.27],[33.92,.99],[34.53,.97],[35.33,.92],[35.79,.92],[36.09,.3],[36.42,.97],[36.71,.23],[37.04,1.0],[37.55,.99],[37.86,.93],[38.32,.96],[38.64,.45],[38.96,.95],[39.58,1.0],[39.91,.29],[40.38,1.0],[40.84,.92],[41.47,1.0],[42.11,.98],[42.59,.29],[43.08,.87],[44.02,.94],[45.58,.94],[45.92,.34],[46.22,.24],[46.54,.91],[47.06,.27],[47.36,.25],[47.67,.28],[47.96,.99],[49.07,.94],[49.34,.2],[50.17,.23],[50.48,.99],[50.79,.7],[51.15,.27],[51.6,.87],[52.08,.32],[52.37,.32],[52.71,.61],[53.02,.93],[54.12,.94],[55.24,.25],[55.69,.95],[56.03,.37],[56.33,.36],[56.63,.92],[57.15,.32],[57.43,.3],[57.77,.71],[58.24,.96],[59.17,.86],[59.98,.25],[60.3,.26],[60.75,.94],[61.07,.3],[61.4,.34],[61.69,.89],[62.17,.96],[62.63,.98],[63.11,.93],[63.9,.24],[64.22,.89],[65.33,.69],[65.79,.91],[66.15,.34],[66.61,.89],[67.86,.59],[68.18,.88],[68.69,.26],[69.27,.89],[70.08,.23],[70.41,.61],[70.86,.91],[71.24,.3],[71.83,.89],[72.3,.92],[72.77,.97],[73.23,.92],[73.7,.23],[74.32,.92],[75.44,.69],[75.92,.84],[76.23,.31],[76.86,.87],[77.48,.28],[77.96,.66],[78.26,.93],[78.57,.28],[78.92,.29],[79.38,.88],[80.49,.58],[80.96,.84],[81.34,.23],[81.9,.93],[82.21,.29],[82.54,.9],[82.84,.96],[83.15,.44],[101.34,.73],[101.65,.85],[101.98,.81],[102.29,.74],[102.6,.84],[103.05,.84],[103.55,.96],[103.87,.94],[104.19,.25],[104.64,.93],[105.27,.93],[105.76,.24],[106.08,.9],[106.54,.85],[107.17,.94],[107.81,.95],[108.29,.92],[108.61,.98],[108.93,.93],[109.57,.9],[110.33,.97],[110.69,.31],[111.14,.86],[111.6,.81],[112.23,.94],[112.86,.88],[113.34,.88],[113.65,.91],[113.97,.87],[114.28,.25],[114.74,.93],[115.37,.93],[116.18,.95],[116.65,.87],[117.27,.9],[117.9,.93],[118.4,.96],[118.7,.97],[119.01,.92],[119.8,.96],[120.13,.3],[120.42,.98],[120.94,.26],[121.24,.9],[121.69,.9],[122.3,.97],[122.67,.3],[122.96,.95],[123.26,.32],[123.56,.28],[123.9,.86],[124.54,.92],[125.15,.95],[125.64,.87],[126.41,.98],[127.05,.99],[127.68,.91],[128.18,.81],[128.49,.81],[128.97,.89],[129.29,.26],[129.6,.87],[130.22,.94],[130.86,.83],[131.15,.23],[131.49,.89],[132.13,.87],[132.75,.86],[133.24,.88],[133.54,.23],[133.86,.91],[134.65,.88],[135.28,.85],[135.89,.89],[136.38,.93],[137.18,.89],[137.64,.88],[137.94,.23],[138.28,.89],[138.58,.9],[138.9,.91],[139.7,.86],[140.32,.9],[140.97,.89],[141.44,.95],[141.92,.89],[142.24,.86],[142.56,.83],[143.17,.87],[143.63,.23],[143.98,1.0],[144.28,.92],[144.92,.96],[145.56,.92],[146.03,.24],[146.5,.97],[146.96,.91],[147.28,.32],[147.6,.95],[148.2,1.0],[148.71,1.0],[149.03,1.0],[149.34,.92],[149.73,.28],[150.15,.96],[150.75,1.0],[151.1,.28],[151.55,1.0],[151.85,.92],[152.16,.24],[152.66,1.0],[153.0,.25],[153.27,1.0],[153.58,.97],[154.07,.99],[154.54,.97],[154.88,.31],[155.19,.95],[155.78,.99],[156.13,.27],[156.6,1.0],[157.06,.93],[157.38,.27],[157.72,.98],[158.02,.23],[158.33,.98],[158.81,1.0],[159.13,.99],[159.44,.89],[159.92,.31],[160.25,.99],[160.85,.99],[161.19,.27],[161.65,.96],[162.12,.97],[162.43,.38],[162.76,.99],[163.39,.99],[163.68,.24],[164.15,.96],[165.1,.22],[166.87,.94],[167.32,.22],[167.59,.23],[168.58,.23],[168.91,.73],[169.39,.96],[169.7,.35],[170.16,.28],[170.81,.23],[171.14,.22],[171.55,.37],[171.91,.93],[172.33,.26],[172.72,.37],[173.12,.25],[173.66,.22],[173.97,.68],[174.43,.91],[174.76,.24],[176.97,.95],[178.69,.27],[179.01,.75],[179.48,.96],[180.57,.34],[181.57,.34],[182.0,.95],[183.46,.6],[183.91,.57],[184.54,.91],[185.49,1.0],[186.28,.32],[187.05,.92],[188.02,.91],[188.34,.27],[189.11,.72],[189.44,.87],[190.55,.89],[191.32,.33],[191.64,.27],[192.1,.94],[192.39,.23],[193.06,.93],[193.85,.39],[194.14,.71],[194.63,.83],[195.05,.29],[195.61,.91],[195.91,.27],[196.38,.25],[196.74,.27],[197.16,.96],[197.66,.33],[198.12,.91],[198.59,.3],[199.21,.72],[199.7,.91],[200.06,.26],[200.63,.91],[201.29,.24],[201.8,.27],[202.2,.95],[202.55,.32],[202.85,.24],[203.16,.96],[203.49,.26],[203.81,.28],[204.3,.63],[204.75,.78],[205.22,.87],[205.53,.23],[205.83,.94],[206.51,.93],[207.12,.91],[207.76,.92],[208.05,.28],[208.36,.95],[209.01,.89],[209.5,.3],[209.81,.87],[210.28,.91],[210.58,.38],[211.07,.93],[211.55,.92],[211.88,.63],[212.34,.88],[212.82,.88],[213.11,.35],[213.6,.93],[214.07,.83],[214.39,.33],[214.85,.88],[215.33,.91],[215.63,.24],[215.94,.96],[216.61,.89],[216.92,.61],[217.38,.87],[217.87,.95],[218.17,.3],[218.46,.93],[219.13,.86],[219.44,.63],[219.73,.97],[220.05,.22],[220.4,.9],[220.68,.38],[221.18,.93],[221.66,.9],[221.94,.67],[222.29,.78],[222.59,.87],[223.06,.84],[223.55,.83],[224.02,.88],[224.34,.82],[224.83,.97],[225.13,.9],[225.45,.29],[225.9,.98],[226.53,.92],[227.36,.94],[227.82,.87],[228.46,.94],[228.76,.3],[229.08,.93],[229.55,.95],[229.87,.9],[230.18,.95],[230.97,.94],[231.32,.24],[231.6,.95],[232.09,.28],[232.39,.95],[232.71,.95],[233.49,.95],[233.83,.3],[234.13,.97],[234.6,.91],[234.9,.9],[235.23,.98],[236.01,.94],[236.32,.22],[236.65,.96],[237.46,.93],[237.92,.89],[238.56,1.0],[239.18,.94],[239.65,.98],[239.97,.91],[240.3,.89],[240.93,.92],[241.43,.27],[241.7,.99],[242.13,.21],[242.49,.93],[242.95,.91],[243.58,.96],[243.86,.25],[244.25,.94],[244.68,.32],[245.18,.92],[245.8,.86],[246.26,.92],[246.59,.22],[246.9,.85],[247.67,.96],[248.31,.98],[248.78,.9],[249.45,.87],[249.76,.83],[250.07,.91],[250.71,.89],[251.34,.94],[251.71,.27],[252.13,.8],[252.61,.93],[252.92,.56],[253.21,.23],[253.56,.6],[253.87,.88],[254.34,.84],[254.82,.36],[255.12,.85],[255.45,.24],[255.75,.87],[256.38,.9],[256.7,.27],[257.15,.89],[257.79,.94],[258.43,.9],[258.89,.87],[259.55,.91],[259.85,.93],[260.33,.87],[260.96,.89],[261.43,.92],[261.9,.28],[262.24,.9],[262.69,.9],[263.17,.9],[263.66,.41],[264.13,.83],[264.45,.88],[264.93,.93],[265.25,.98],[268.04,.2],[268.42,.23],[274.24,.52],[274.71,.74],[275.03,.34],[275.35,.97],[275.64,.21],[276.44,.95],[277.53,1.0],[278.02,1.0],[278.49,1.0],[278.96,.93],[279.77,.23],[280.07,.95],[280.37,.99],[280.78,.22],[281.49,.95],[281.78,.22],[282.29,.22],[282.59,.97],[282.88,.98],[283.24,.86],[283.54,.84],[283.87,.69],[284.19,.78],[284.6,.92],[284.94,.81],[285.41,1.0],[286.06,.23],[286.53,.97],[287.13,.98],[287.95,.96],[288.26,.97],[288.63,.22],[289.05,.95],[289.4,.3],[289.68,1.0],[290.16,.99],[290.48,1.0],[290.8,1.0],[291.6,.96],[291.9,.23],[292.21,.99],[293.0,.98],[293.33,.97],[293.66,.23],[294.12,.96],[294.42,.28],[294.72,.97],[295.21,.98],[295.52,.94],[295.86,1.0],[296.17,.23],[296.51,1.0],[297.26,1.0],[298.06,.98],[298.54,.94],[299.17,.95],[299.78,1.0],[300.26,.99],[300.57,.94],[300.91,.98],[301.55,.98],[302.0,.34],[302.33,.99],[302.65,.99],[303.11,1.0],[303.57,.94],[304.39,1.0],[304.85,.92],[305.13,1.0],[305.5,.51],[305.8,.9],[306.11,.93],[306.43,.95],[306.75,.93],[307.08,.89],[307.4,.95],[307.71,.96],[308.02,.87],[308.34,.88],[308.64,.95],[308.98,.93],[309.43,.92],[309.91,.9],[310.22,.9],[310.71,.88],[311.16,.96],[311.51,.96],[311.82,.88],[312.14,.98],[312.44,.93],[312.77,.9],[313.24,.87],[313.72,.94],[314.03,.92],[314.5,.92],[314.82,.88],[315.28,.93],[315.58,.23],[315.92,.93],[316.2,.97],[316.53,.98],[316.82,.91],[317.17,.83],[317.47,.93],[317.79,.92],[318.1,.92],[318.42,.97],[318.74,.91],[319.07,.91],[319.54,.95],[319.86,.92],[320.33,.92],[320.8,.92],[321.26,.96],[321.61,.91],[322.06,.92],[322.39,.91],[322.86,.94],[323.49,.94],[323.81,.96],[324.28,.94],[324.92,.93],[325.36,.95],[325.84,1.0],[326.17,.96],[326.97,.95],[327.6,.98],[328.05,.22],[328.41,.96],[328.71,.85],[329.49,.89],[329.78,.29],[330.1,1.0],[330.6,.96],[330.91,.99],[331.22,.95],[331.86,.97],[332.33,.25],[332.65,1.0],[333.15,.26],[333.45,1.0],[333.91,.95],[334.54,.98],[334.86,.29],[335.17,.91],[335.65,.94],[335.95,.92],[336.28,.99],[336.64,.25],[337.07,.98],[337.7,.94],[338.5,.95],[338.96,.93],[339.61,.94],[340.23,.99],[340.69,.94],[341.02,1.0],[341.34,1.0],[341.98,.92],[342.48,.26],[342.75,.97],[343.05,.85],[343.55,.81],[345.12,1.0],[345.44,.82],[346.07,1.0],[346.39,.97],[347.04,.94],[347.49,.91],[347.8,.92],[348.28,.96],[348.59,.95],[348.9,.99],[349.7,.93],[350.01,.93],[350.32,.93],[350.8,.93],[351.12,.93],[351.42,.97],[352.23,.99],[352.54,.94],[352.84,.96],[353.33,1.0],[353.66,.96],[354.12,.89],[354.46,.91],[354.9,.78],[355.39,.9],[355.68,.86],[356.17,.95],[356.51,.95],[356.82,.3],[357.29,.95],[357.6,.92],[357.89,.92],[358.39,.97],[358.7,.84],[359.02,.93],[359.47,.24],[359.8,.91],[360.07,.25],[360.44,.97],[360.91,.91],[361.21,.88],[361.53,.93],[362.33,.97],[362.68,.78],[362.95,.84],[363.26,.92],[363.73,.77],[364.22,.87],[364.71,.94],[365.05,.26],[365.37,.76],[365.8,.86],[366.12,.79],[366.58,.92],[366.88,.91],[367.5,.94],[368.0,.93],[368.34,.95],[368.68,1.0],[368.99,.92],[369.46,.92],[369.74,.28],[370.07,.88],[370.53,.98],[370.84,.27],[371.18,.97],[371.64,.97],[371.97,.96],[372.46,.93],[373.06,.99],[373.39,1.0],[373.88,.99],[374.19,.93],[374.68,.97],[375.14,.99],[375.6,.93],[375.99,.8],[376.37,.8],[376.68,.9],[377.13,.95],[377.61,.93],[377.93,.98],[378.43,.99],[378.79,1.0],[379.08,.92],[379.56,.9],[379.86,.23],[380.16,.9],[380.47,.97],[380.94,.28],[381.29,.99],[381.75,.98],[382.07,.96],[382.7,1.0],[383.01,.96],[383.49,1.0],[383.97,.95],[384.29,.93],[384.75,.97],[385.23,.98],[385.71,1.0],[386.34,.33],[386.73,.24]],
  shine:[[2.34,.8,.34],[4.39,.33,.64],[8.19,.33,1.8],[8.97,.43,.52],[11.17,.52,.23],[12.28,.44,.35],[19.06,.33,.41],[21.27,.42,.25],[22.08,1.0,.26],[22.7,1.0,1.8],[23.33,.73,1.8],[24.11,.51,.67],[24.6,.58,1.8],[25.38,.48,.57],[25.85,.54,.75],[26.64,.48,.65],[27.13,.54,1.8],[27.75,.44,1.8],[28.37,.52,1.8],[29.16,.53,1.8],[29.66,.67,.59],[30.47,.42,.52],[30.91,.56,.79],[31.54,.51,.78],[32.16,.69,1.67],[32.63,.44,1.25],[33.44,.5,1.8],[34.22,.59,1.8],[34.7,.51,1.8],[35.47,.42,.7],[35.94,.54,1.8],[36.72,.5,1.8],[37.2,.53,1.8],[37.84,.44,.82],[38.48,.52,1.8],[39.26,.59,1.8],[39.75,.57,1.32],[41.31,.48,.4],[42.67,.71,.25],[43.54,.52,.99],[44.32,.61,.59],[44.8,.65,.73],[45.3,.41,.21],[46.06,.66,1.8],[46.86,.61,.21],[47.32,.7,1.8],[47.89,.45,.23],[48.58,.69,1.8],[49.37,.52,.55],[49.85,.69,.73],[50.47,.49,.21],[51.12,.94,.75],[51.59,.57,.24],[52.7,.92,.26],[53.16,.9,.21],[53.62,.56,1.8],[54.41,.54,.51],[54.91,.57,.59],[55.68,.43,.62],[56.16,.8,.83],[56.63,.55,.34],[57.43,1.0,.37],[58.06,.66,.21],[58.7,.89,.79],[59.16,.58,.54],[59.98,.84,.62],[60.59,.7,.21],[61.22,.78,.73],[61.68,.81,.32],[62.48,.83,1.1],[62.94,.8,.23],[63.46,.6,.27],[64.21,.5,.28],[65.0,.89,1.8],[66.12,1.0,.21],[66.76,.66,.21],[67.36,.82,.21],[67.84,1.0,.21],[68.34,.57,.21],[69.13,.81,.21],[69.63,.71,.21],[70.4,.9,.3],[70.85,.56,.71],[71.33,.97,.93],[72.11,.72,1.8],[72.6,.58,.48],[73.07,.45,.87],[73.54,.91,.27],[74.16,.6,.56],[74.66,.74,.33],[75.1,.95,.3],[76.38,1.0,.21],[77.63,.98,.22],[78.1,.75,1.8],[78.88,.97,.62],[79.37,.69,.21],[80.17,.82,.44],[80.95,.61,1.8],[81.43,.9,.8],[82.21,.99,1.8],[82.71,.47,1.25],[83.14,.9,.5],[84.03,.91,.63],[84.81,1.0,.38],[85.46,1.0,1.8],[86.02,1.0,1.26],[86.72,.51,.44],[87.3,1.0,.34],[87.91,.76,.25],[88.43,1.0,1.18],[89.16,.8,.51],[90.4,.73,.44],[91.01,.62,1.24],[91.56,.67,.93],[92.14,.57,1.11],[93.48,1.0,.93],[94.13,.7,1.8],[94.74,1.0,.46],[95.34,1.0,.74],[96.07,.94,.24],[96.8,.69,.4],[97.3,1.0,.3],[97.9,.88,1.8],[98.53,.83,1.4],[99.33,.71,.57],[100.8,1.0,.23],[101.63,.89,1.21],[102.28,.81,.75],[102.74,.69,.25],[103.6,.83,.32],[104.21,.66,1.8],[105.22,.81,.34],[105.98,.65,.47],[106.4,.68,.27],[107.33,.85,.22],[108.12,.85,.39],[108.65,.8,.34],[109.22,.76,.44],[109.92,.74,.56],[110.5,.44,1.8],[111.48,.8,.55],[112.09,.68,.38],[112.71,.94,.21],[113.36,.8,.21],[113.76,.8,.24],[114.28,.74,.33],[114.93,.79,.63],[115.54,.85,.21],[115.97,.62,.63],[116.5,.71,.31],[116.97,.58,.21],[117.47,.83,.21],[118.23,.73,.47],[119.12,.85,.29],[119.64,.77,.21],[120.1,.67,.38],[120.94,.8,.21],[121.84,.98,.24],[122.4,.61,.21],[122.8,.96,.21],[123.27,.55,.21],[123.74,.97,.28],[124.39,.88,.37],[125.12,.82,.39],[125.64,.93,.21],[126.15,.88,.21],[126.63,.85,.32],[127.23,.86,.58],[127.86,.69,.21],[128.48,.82,.51],[128.95,.84,.23],[129.45,.86,.39],[130.06,.59,.8],[130.65,.84,.63],[131.64,.69,1.46],[132.24,.8,.84],[132.79,.79,.33],[133.32,.54,.47],[133.86,.91,.29],[134.47,.92,.28],[135.1,.81,.51],[135.54,.77,.21],[136.24,.97,.25],[136.71,.93,.24],[137.34,.81,.81],[138.17,.85,.26],[138.67,.71,.21],[139.61,.8,.24],[140.2,.83,.82],[140.68,.8,.21],[141.2,.72,.68],[142.27,.77,1.45],[142.84,.73,.89],[143.48,.79,.34],[144.6,.54,.75],[145.38,.48,1.8],[145.86,.64,1.17],[146.32,.44,1.78],[147.13,.71,1.8],[147.88,.56,1.8],[148.36,.48,1.8],[148.82,.48,1.8],[149.66,.5,.76],[150.43,.58,1.27],[150.93,.52,1.38],[152.63,.48,.29],[153.78,.62,.33],[154.69,.49,1.8],[155.47,.56,1.8],[155.96,.56,.76],[156.41,.46,1.8],[157.22,.72,1.8],[157.99,.49,.62],[158.49,.58,.75],[158.94,.49,1.8],[159.88,.44,1.8],[160.52,.52,1.8],[161.0,.46,.75],[161.54,.45,.82],[162.28,.66,.78],[163.07,.54,.65],[163.9,.7,.25],[164.37,.74,.25],[164.8,.53,.67],[165.57,.48,.54],[166.06,.84,.7],[166.71,.33,1.8],[167.32,.94,1.45],[167.95,.82,.82],[168.58,.93,.21],[169.23,.75,.93],[169.86,1.0,.38],[170.33,.71,.28],[171.13,.75,.79],[171.75,.68,.7],[172.37,1.0,.79],[173.19,.37,.39],[173.96,.76,.37],[174.43,.89,.21],[174.91,.96,1.03],[175.36,.8,.67],[176.17,.83,.44],[176.78,.36,1.8],[177.42,1.0,1.8],[178.07,.91,.47],[178.66,1.0,.23],[179.37,.74,.54],[179.96,.89,.88],[180.43,.53,.45],[181.22,1.0,1.8],[181.85,.73,1.8],[182.49,.8,.73],[182.97,.64,.23],[183.74,.87,1.41],[184.38,.73,.74],[185.01,.92,.21],[185.48,.52,.34],[186.27,1.0,.38],[186.9,.36,.75],[187.54,1.0,.36],[188.01,.64,.21],[188.79,1.0,.41],[189.59,.96,.21],[190.05,.92,1.61],[190.71,.79,.21],[191.32,.8,.91],[191.93,.79,.26],[192.57,1.0,.76],[193.05,.58,.24],[193.85,.91,.59],[194.4,.83,.51],[195.14,.64,.59],[195.93,.89,.3],[196.38,.81,.34],[197.01,.35,1.8],[197.64,.93,.25],[198.11,.95,.21],[198.9,.98,.48],[199.69,.58,.52],[200.18,1.0,.48],[200.62,.74,1.8],[201.43,1.0,.23],[201.9,.85,.26],[202.67,.93,.56],[203.15,.74,.28],[204.12,.82,1.47],[204.6,.47,.8],[205.22,1.0,.59],[205.68,.7,.38],[206.49,1.0,.89],[207.28,.93,.24],[207.97,.77,.54],[208.53,.75,.34],[209.01,1.0,.21],[209.88,.78,1.26],[210.52,.86,.36],[211.06,.61,1.8],[211.87,1.0,.24],[212.32,.76,1.31],[212.78,.82,.87],[213.58,.76,1.8],[214.06,.64,1.8],[214.51,.76,1.8],[215.33,.87,.57],[216.17,.6,.38],[216.9,.84,.55],[217.56,.76,.87],[218.13,.77,.26],[218.73,.71,.21],[219.43,.78,.58],[220.08,1.0,.75],[220.64,.74,.21],[221.33,.88,.9],[221.94,.88,.26],[222.44,.49,1.06],[222.9,.85,1.01],[223.4,.98,.47],[224.15,.77,.35],[224.81,1.0,.28],[225.53,.78,.31],[226.14,.85,.51],[226.68,.73,.21],[227.23,.59,.35],[227.63,.71,.21],[228.29,.79,.43],[228.98,.68,.21],[229.4,.73,.39],[229.92,.81,.29],[230.47,.69,.84],[231.03,.76,.62],[231.47,.7,1.8],[232.45,.75,.23],[233.11,.7,.21],[233.56,.71,.3],[233.96,.88,.21],[234.63,.74,.21],[235.17,.86,.47],[236.04,.7,.84],[236.54,.88,.3],[237.64,.79,.22],[238.77,.84,.21],[239.47,.82,.99],[240.01,.73,.41],[240.43,.92,.25],[241.28,.71,.36],[242.17,.96,.21],[243.09,.96,.21],[244.05,.97,.21],[244.53,.58,.21],[244.99,.94,.24],[245.64,.8,.3],[246.29,.83,.51],[246.77,.75,.21],[247.44,.87,.21],[247.9,.86,.33],[248.53,.87,.21],[249.27,.84,.29],[250.05,.81,.37],[250.71,.77,.33],[251.37,.75,.51],[251.82,.7,.21],[252.31,.66,.51],[252.8,.73,1.54],[253.35,.82,1.01],[254.16,.73,.23],[255.15,.9,.31],[255.79,.75,.33],[256.43,.71,.45],[256.85,.75,.21],[257.52,.89,.21],[257.99,.94,1.45],[258.6,.87,.21],[259.36,.8,.28],[259.78,.66,.6],[260.49,.75,.28],[260.91,.71,.21],[261.52,.74,.34],[261.94,.81,1.19],[262.41,.63,.64],[263.0,.78,1.8],[263.6,.78,1.43],[264.26,.77,.79],[264.92,.8,.21],[266.2,.49,.37],[268.09,.39,1.8],[268.56,.4,.68],[269.63,.54,.78],[270.25,.53,.26],[271.24,.55,.96],[272.14,.58,1.8],[272.8,.65,1.56],[274.52,.47,1.8],[275.34,.92,1.04],[276.62,.7,1.51],[278.23,.65,.34],[278.69,.7,.56],[279.11,.54,.28],[279.75,.53,.36],[280.41,.48,.96],[281.35,.51,1.13],[282.32,.81,.22],[282.87,.68,.58],[283.83,.5,.75],[284.77,.93,.3],[285.17,.76,.21],[285.61,.7,.52],[286.06,.56,1.1],[286.78,.52,.38],[287.32,.75,.51],[288.75,.63,1.22],[289.24,.65,.73],[289.85,.78,.49],[290.33,.77,.79],[291.36,.69,.22],[291.91,.62,.21],[292.37,.58,1.8],[293.21,.53,.4],[293.64,.66,.47],[294.66,.58,.44],[295.57,.62,1.7],[296.17,.54,.92],[296.95,.48,.36],[297.43,.78,1.8],[297.87,.55,.76],[298.62,.58,.72],[299.46,.67,.67],[300.11,.45,1.13],[300.65,.61,.21],[301.22,.67,.21],[301.98,.62,.24],[302.53,.64,.26],[302.98,.53,.21],[304.02,.64,.23],[304.46,.59,.25],[304.98,.74,.33],[305.6,.86,.64],[306.26,.55,.37],[306.94,.64,.62],[307.54,.46,1.09],[308.42,.78,.28],[309.58,.61,.27],[310.05,.7,.71],[311.11,.77,.58],[311.52,.5,.41],[312.32,.73,.31],[313.58,.72,1.77],[314.25,.55,.31],[315.17,.53,.32],[316.34,.55,.85],[316.98,.65,.59],[317.42,.41,.93],[318.24,.63,.9],[318.66,.62,.93],[319.3,.7,.34],[319.83,.53,.23],[321.03,.75,.21],[321.9,.51,.21],[322.68,.49,1.8],[323.14,.41,1.2],[323.63,.57,.32],[324.09,.63,.48],[324.57,.58,.57],[325.06,.68,.21],[325.84,1.0,.36],[326.5,.74,.45],[327.28,.82,.66],[327.85,.67,.21],[328.67,.79,.21],[329.65,.77,.21],[330.35,.73,.21],[330.9,.76,.31],[331.37,.58,.21],[331.81,.71,.21],[332.38,.69,.38],[333.54,.77,.21],[334.47,.76,.37],[335.32,.78,.21],[335.75,.79,.55],[336.6,.8,.21],[337.25,.82,.58],[337.84,.66,.21],[338.35,.74,.6],[338.91,.79,.21],[339.47,.82,.21],[340.37,.77,.21],[340.77,.72,1.8],[341.33,.78,.33],[342.2,.72,.55],[342.61,.6,.24],[343.92,.91,.21],[344.4,.85,.21],[345.15,.92,.28],[345.76,1.0,.24],[346.72,.73,.49],[347.64,.75,.22],[348.47,.9,.21],[348.97,.72,1.8],[349.66,.66,.54],[350.17,.73,.68],[351.28,.7,.26],[352.41,.76,.89],[352.93,.73,.3],[353.49,.65,.51],[353.96,.57,1.33],[354.44,.82,.85],[355.11,.84,.25],[355.53,.55,1.22],[356.01,.87,.21],[356.41,.77,.21],[356.83,.76,.31],[357.48,.9,.58],[358.02,.66,1.8],[358.58,.89,.24],[359.1,.83,.24],[359.64,.78,.79],[360.4,.82,.48],[360.88,.68,.53],[361.33,.79,1.8],[361.85,.92,.39],[362.47,.69,.86],[362.95,.82,.21],[363.57,.59,1.54],[364.41,.85,1.64],[365.15,.69,.9],[365.65,.87,.45],[366.71,.61,1.05],[367.19,.71,.61],[367.65,.69,.51],[368.49,.67,.25],[369.35,.66,.87],[370.53,.57,.23],[371.36,.61,.49],[371.77,.63,.98],[372.62,.67,.28],[373.55,.71,.21],[374.36,.67,.87],[375.6,.62,.34],[376.4,.59,.21],[377.08,.63,.64],[378.26,.66,.57],[378.95,.6,.21],[379.38,.68,.21],[379.84,.7,.71],[380.33,.65,.92],[381.08,.8,.21],[382.01,.61,.42],[382.42,.68,.21],[382.83,.64,1.8],[383.37,.67,.25],[384.44,.76,.94],[385.38,.76,.43]],
  words:[42.68,52.28,62.78,65.98,66.65,67.32,73.12,76.08,76.7,77.34,83.0,92.8,101.42,111.02,113.72,120.72,163.94,173.96,183.9,187.18,187.86,188.49,194.16,197.38,198.0,198.63,204.22,212.64,223.3,232.32,234.94,241.86,326.04,333.26,336.04,342.92]
};

  const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function rise(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  function span(t,a,b,c,d){return rise(t,a,b)*(1-rise(t,c,d));}
  // The lyric clock runs in all three views, even when the renderer sleeps.
  // Fade the existing scroll container only; don't change LRC or seek indices.
  let lyricFade=1, mutedLine=null;
  window.__hueIrisLyrics=function(node,num,t,idx){
    if(num!=='02' && lyricFade===1 && !mutedLine)return;
    let gain=1, previous=null;
    if(num==='02'){
      const resume=t<200?163.94:326.04;
      const out=t<200?129.1:249.75;
      gain=1-span(t,out,out+3.12,resume-1.82,resume+.32)-rise(t,354.1,359.1);
      // Reintroduce the upcoming line first. The old refrain must not
      // light up again just before the next phrase becomes active.
      if(t>resume-1.82 && t<resume-.15)previous=node.children[idx];
    }
    if(previous!==mutedLine){
      if(mutedLine)mutedLine.style.removeProperty('visibility');
      mutedLine=previous;
      if(previous)previous.style.visibility='hidden';
    }
    if(gain===lyricFade)return;
    if(gain===1)node.style.removeProperty('--hue-lyric-gain');
    else node.style.setProperty('--hue-lyric-gain',gain.toFixed(4));
    if(gain<.015)node.style.setProperty('visibility','hidden','important');
    else if(lyricFade<.015)node.style.removeProperty('visibility');
    lyricFade=gain;
  };
  function eventAt(a,t) {
    let lo=0, hi=a.length;
    while(lo<hi) {
      const m=(lo+hi)>>1;
      if((typeof a[m]==='number'?a[m]:a[m][0])<=t) lo=m+1;
      else hi=m;
    }
    return lo-1;
  }
  // Integrate overlapping highlights in three radial directions. A fresh
  // attack never resets another petal, including when seeking into a chord.
  const tailLength=irisNotes.shine.reduce((m,n)=>Math.max(m,n[2]+.36),0);
  function harmonics(t,hi) {
    const power=[0,0,0], travel=[0,0,0];
    let sustain=0;
    for(let j=hi;j>=0;j--){
      const [on,level,hold]=irisNotes.shine[j], age=t-on;
      if(age>tailLength)break;
      const a=level*span(age,0,.075,hold*.65,hold+.36);
      const slot=j%3;
      power[slot]+=a;
      travel[slot]+=a*rise(age,0,hold+.13);
      sustain=Math.max(sustain,a);
    }
    for(let i=0;i<3;i++)travel[i]/=Math.max(.001,power[i]);
    return {sustain,power,travel};
  }
  function cueAt(t,reduced) {
    const idx=eventAt(irisNotes.pulse,t), hi=eventAt(irisNotes.shine,t);
    const lyric=eventAt(irisNotes.words,t);
    const beat=irisNotes.pulse[idx];
    const dt=beat?t-beat[0]:12;
    const sung=lyric>=0?t-irisNotes.words[lyric]:12;
    const hit=beat?beat[1]*rise(dt,0,.055)*Math.exp(-dt*5.2):0;
    const {sustain,travel,power}=harmonics(t,hi);
    const word=rise(sung,0,.12)*Math.exp(-sung*1.32);
    // Two ripples can coexist in the three-syllable phrases.
    const voice=[];
    for(let i=0;i<2;i++){
      const a=lyric>=i?t-irisNotes.words[lyric-i]:10;
      voice.push(rise(a,0,1.36),span(a,0,.12,.58,1.62));
    }
    const call=span(t,100.5,102.8,123,132)+span(t,222.5,224.8,248,261);
    const vanish=span(t,203.15,211.6,217.6,224.85);
    const thorn=span(t,163.94,171.2,202.9,209.5);
    const river=span(t,234.94,255,309,327);
    const sink=span(t,325.8,334.4,335.2,342.92);
    const dawn=span(t,331.25,337.2,341.8,351);
    const memory=span(t,205.2,211.3,218.7,224.9);
    const garden=rise(t,342.92,349.1);
    const calm=span(t,263.45,268,273.9,279.8);
    const glassWind=span(t,130,135,151,158);
    const autumn=span(t,154.8,162.7,165,173);
    const lift=span(t,276,285,302,312);
    const gather=span(t,304.4,318.3,325.8,334);
    const radiance=span(t,371,377.8,385.75,387.6);
    const silent=rise(t,386.32,390.95);
    const space=span(t,129.1,138.8,153.5,163.8)+span(t,249.75,261,313,325.85)+rise(t,354.1,367);
    const motion=reduced? .18:1;
    const triplet = [65.98,76.08,187.18,197.38].findIndex(start=>t>=start && t<start+2.13);
    const accent=triplet<0 ? -1 : lyric-[3,7,17,21][triplet];
    const clock=reduced?0:Math.min(386,t)+1.58*(1-Math.exp(-Math.max(0,t-386)/1.58));
    const unfurl=.09+.44*rise(t,22.1,29)-.14*rise(t,52.28,61)+.23*rise(t,82.8,90)+
      .38*rise(t,101.42,104.8)-.28*rise(t,142,161)-.23*rise(t,164,183)+
      .48*rise(t,221.6,227.25)-.36*rise(t,254,281)-.43*rise(t,326.04,334)+.82*rise(t,336.04,345);
    return {t,clock,hit:hit*motion,word:word*motion,sustain:sustain*motion,
      voice,travel,power,dawn,memory,
      glassWind,autumn,lift,gather,radiance,space,
      call,vanish,thorn,river,sink,garden,calm,silent,motion,unfurl,accent,
      flutter:beat?sin(dt*18)*Math.exp(-dt*5.4)*beat[1]*motion:0,
      rose:span(t,209.1,214.5,219.8,226.4),warm:rise(t,333.9,344),
      veil:rise(t,0,4)};
  }

  // Petal surfaces share a throat and sweep along separate radial arcs.
  // Coordinates: u across the petal, v from the stem to the ruffled lip.
  function petalPoint(kind,seed,u,v,opened) {
    const fall=kind===0, upright=kind===1, style=kind===2;
    const t=v, angle=pi*t, wing=Math.pow(Math.max(.00001,sin(angle)),fall? .46:.62);
    const edge=Math.pow(Math.abs(u),2.6), f=seed*2.41;
    const pleat=sin(u*10+t*3+f)+.43*sin(u*19-t*7+f*.4)+.18*sin(u*39+v*8);
    const curl=(.32+.68*edge)*rise(t,.22,.94);
    const frill=sin(t*21+f*.72+u*2.8)+.31*cos(t*43-f+u*6.7)+.14*sin(61*t+7*u+f);
    let radius, height, half, cup;
    if(fall) {
      // A rising bridge falls away into the pendulous outer lobe.
      radius=.034+(1.03+.08*sin(f))*sin(t*1.65)+.13*sin(angle*2.1)*t;
      height=.07+.31*sin(t*3.3)-.42*t*t-.11*rise(t,.54,1);
      half=wing*(.083+.69*rise(t,.08,.67));
      cup=.124*(1-edge)*sin(t*pi*1.8)+.076*pleat*curl+.043*frill*edge*wing;
    } else if(upright) {
      radius=.03+.46*sin(angle*.88)+.075*sin(t*7+f)+.09*rise(t,.70,1);
      height=.04+t*(.99+.072*cos(f))+.045*wing;
      half=wing*(.11+.43*rise(t,0,.77));
      cup=-.25*edge*wing+.086*pleat*curl+.042*frill*edge*wing;
    } else if(style) {
      radius=.016+.66*t;
      height=.07+.4*sin(t*2.34)+.12*rise(t,.8,1);
      half=wing*(.04+.17*t);
      cup=-.08*edge*wing+.014*pleat*curl;
    } else if(kind===3) {
      return [.008*sin(8*v)+u*.037*(1-.55*v),-2.4+2.45*v,.028*Math.sqrt(1-u*u)];
    } else {
      const w=.10*Math.pow(Math.max(.0001,sin(angle)),.72);
      return [u*w+.035*sin(4*t),-1.9+2.28*t,.05+.55*t*t-.047*Math.abs(u)*wing];
    }
    const radialTilt=fall?rise(t,.26,.86)*1.72:upright?-pi*.48:0;
    radius+=cup*sin(radialTilt);
    height+=cup*cos(radialTilt);
    const shut=(fall? .17:upright? .14:.09)*wing+.024;
    const budY=t*(style? .7:fall?1.09:1.19);
    radius=mix(shut,radius,opened);
    height=mix(budY,height,opened);
    half*=mix(.33,1,opened);
    const ridge=.013*sin(14*u+t*2.8+f)*t+.013*sin(u*23-t*9)*edge;
    const x=u*half*(1+curl*.061*sin(t*18+f+u)+edge*.055*frill*t)+.088*sin(v*4+f)*wing*opened;
    const twist=(.19*sin(t*4+f)+.15*cos(f))*opened;
    height+=(fall?-.076:.062)*pleat*t*t*wing+.019*frill*edge*wing;
    return [x,height+x*twist+ridge,radius+.015*cos(u*10+t+f)*wing+.026*sin(t*9+u*7+f)*curl];
  }

  function surface(T,kind,seed,low) {
    const nx=kind>=3?6:low?34:52,ny=kind>=3?19:low?42:57;
    const uv=[],triangles=[];
    const pointSets=[[],[]];
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,k=j*(nx+1)+i;
      uv.push(u,v);
      for(let p=0;p<2;p++) pointSets[p].push(...petalPoint(kind,seed,2*u-1,v,p));
      if(j<ny&&i<nx) triangles.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
    }
    const g=new T.BufferGeometry();
    g.setIndex(triangles);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('position',new T.Float32BufferAttribute(pointSets[0],3));
    g.computeVertexNormals();
    g.setAttribute('bud',g.attributes.position);
    g.setAttribute('budNormal',g.attributes.normal);
    g.deleteAttribute('normal');
    g.setAttribute('position',new T.Float32BufferAttribute(pointSets[1],3));
    g.computeVertexNormals();
    return g;
  }
  const vertex=`
    attribute vec3 bud, budNormal;
    varying vec2 st;
    varying vec3 n;
    uniform float open, wind, impulse, phase;
    void main() {
      st=uv;
      float f=uv.y;
      vec3 p=mix(bud,position,open);
      p.y+=f*f*(impulse*.083+wind*.041*sin(f*2.4+phase));
      p.z+=f*f*.029*sin(phase+st.x*4.0)*wind;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      n=normalMatrix*normalize(mix(budNormal,normal,open));
      gl_Position=projectionMatrix*mv;
    }`;
  const glass=`
    varying vec2 st;
    varying vec3 n;
    uniform sampler2D sky;
    uniform vec2 size;
    uniform float opacity, kind, warmth, rose, luminance, word, beam, phase, blaze, reading;
    uniform vec4 voice;
    uniform vec3 drift;
    uniform vec4 airLight;
    float gauss(float d){return exp(-d*d);}
    void main() {
      float u=st.x*2.-1., v=st.y;
      vec2 uv=gl_FragCoord.xy/size;
      vec3 N=normalize(n);
      if(N.z<0.) N=-N;
      float rim=pow(1.-N.z,2.6);
      float side=(1.-abs(u))/max(.001,fwidth(u));
      float tip=(1.-v)/max(.001,fwidth(v));
      float edge=min(side,tip);
      float bevel=1.-smoothstep(0.,2.4,edge);
      // A thick fold at the throat tapers to translucent, nearly clear lips.
      float depth=sqrt(max(0.,1.-u*u))*(1.-smoothstep(.24,1.,v));
      float folded=.5+.5*cos(u*11.+v*4.);
      float thickness=clamp(.15+.68*depth+.16*folded+.12*rim,0.,1.);
      vec2 bend=N.xy*(.045+.049*rim)*thickness;
      bend.x*=size.y/size.x;
      vec2 center=uv-bend;
      float dispersion=.07+.25*rim+.18*bevel;
      vec3 through=vec3(texture2D(sky,center-bend*dispersion).r,texture2D(sky,center).g,texture2D(sky,center+bend*dispersion).b);
      vec3 reflected=reflect(vec3(0.,0.,-1.),N);
      float silk=dot(reflected,normalize(vec3(-.67,.73,.20)));
      float key=gauss((silk-.62)*6.)+.84*gauss((silk-.82)*23.);
      float strip=dot(reflected,normalize(vec3(.9,.26,-.34)));
      float streak=gauss((strip-.77)*33.)+.45*gauss((strip+.64)*18.);
      float valley=gauss((silk-.27)*7.)+.50*gauss((strip+.49)*7.);
      float wave=v+.045*sin(6.*u+v*3.)+.075*abs(u);
      float crest=gauss((wave-voice.x)*7.)*voice.y+gauss((wave-voice.z)*7.)*voice.w;
      float point=gauss((v-beam)*9.)*gauss((u-.34*sin(phase)) * 4.);
      float veinPhase=u*(21.+15.*v)+.9*sin(7.*v+u*3.)+.7*sin(8.*u+v*3.);
      float vein=pow(abs(cos(veinPhase)),18.)*.66+.34*pow(abs(cos(veinPhase*2.43+sin(v*16.))),12.);
      float filament=vein*(1.-smoothstep(.64,.98,v))*(.4+.6*smoothstep(.08,.36,v));
      vec3 pigment=mix(vec3(.13,.04,.48),vec3(.32,.28,.81),smoothstep(.06,.82,v));
      pigment=mix(pigment,vec3(.38,.62,.92),.28+.22*sin(u*3.+phase));
      if(kind>.5) pigment=mix(pigment,vec3(.78,.67,.93),.39);
      pigment=mix(pigment,vec3(.79,.25,.42),rose*.52);
      pigment=mix(pigment,vec3(.89,.73,.92),warmth*.31);
      if(kind>1.5) pigment=vec3(.90,.78,.96);
      if(kind>2.5) pigment=mix(vec3(.16,.49,.44),vec3(.50,.75,.59),v);
      float heart=gauss((u+.036*sin(v*14.))*3.4)*gauss((v-.48)*4.);
      float mark=kind<.5 ? smoothstep(.17,.88,heart-.14*vein):0.;
      vec3 tint=mix(pigment,vec3(1.,.67,.025),mark);
      float density=clamp(.27+.39*thickness+.18*rim+.085*valley+.24*filament+.32*mark,0.,.97);
      vec3 c=mix(through,tint,density);
      c*=1.-.28*rim-.13*valley-.23*filament;
      c+=.17*key+.26*streak+.044*filament;
      float lumen=crest*(.09+.88*filament+.25*mark)+word*(mark*.56+gauss(v*3.)*.24);
      if(kind<2.5){
        c=mix(c,vec3(1.,.79,.31),clamp(lumen*.51,0.,.8));
        c+=vec3(1.,.83,.48)*(.30*lumen+.4*point*blaze+.22*mark*(.3+luminance));
      }
      float split=sin(3.2*silk+v*4.+u)*.5+.5;
      vec3 prism=mix(vec3(.20,.76,1.),vec3(1.,.55,.28),split);
      c+=.24*prism*rim*(.3+key+streak);
      c=mix(c,mix(pigment*.74,vec3(1.),smoothstep(-.27,.68,silk+.43*streak)),bevel*.67);
      c+=bevel*prism*.16+rim*.14*luminance;
      float alpha=opacity*min(1.,.61+.16*thickness+.18*rim+.23*bevel+.18*mark+.08*streak);
      if(kind<2.5){
        float sweep=gauss((wave-beam)*6.1)*blaze;
        float gold=airLight.y*sweep*(.54*filament+.13*folded+.21*mark);
        c+=vec3(1.,.70,.22)*gold;
        float fire=airLight.x*sweep*(.18+.65*rim+.38*key+.29*bevel);
        c+=prism*fire*.57;
        c=mix(c,through,.49*airLight.z);
      }
      // Recede from the silk edges into the vein network. The throat
      // holds the last trace of light as the outer glass fades.
      if(drift.x>0.){
        float f=smoothstep(0.,1.,drift.x*(.56+.62*v+.23*abs(u)+.12*folded));
        float lace=clamp(filament*1.2+.86*bevel+.55*streak+.42*rim+.51*mark,0.,1.);
        vec3 blush=mix(vec3(.84,.41,.57),vec3(.98,.71,.29),drift.y);
        c=mix(c,mix(blush,vec3(1.),.3*key+.17*streak+.20*drift.z),.71*f);
        alpha*=mix(1.,.025+lace*(.38+.19*drift.z),f);
      }
      if(reading>0.){
        float lane=(1.-smoothstep(.27,.42,uv.x))*(1.-smoothstep(.06,.25,abs(uv.y-.56)));
        alpha*=1.-.82*reading*lane;
      }
      if(airLight.w>0.){
        float lace=.6*bevel+.32*rim+.23*filament+.07*streak;
        c=mix(c,vec3(.58,.59,.77)+.18*prism,airLight.w);
        alpha*=mix(1.,kind<2.5? .028+.34*lace:.035,airLight.w);
      }
      gl_FragColor=vec4(c,alpha);
    }`;


  // Render to a bounded transparent texture, then refract the flower through
  // the same beads as the canvas. The real album keeps its own depth buffer.
  const lensShader=`
    uniform sampler2D flower;
    uniform vec4 drops[9];
    uniform float weights[9], fade, base, book;
    uniform vec4 fit;
    varying vec2 screen;
    void main(){
      vec2 uv=screen*fit.xy+fit.zw;
      vec2 source=uv;
      float glint=0.;
      for(int i=0;i<9;i++){
        if(weights[i]>0.){
          vec2 q=(uv-drops[i].xy)/drops[i].zw;
          float d=dot(q,q);
          if(d<1.){
            source += q*drops[i].zw*(1.18-1.85*d)*weights[i];
            glint+=weights[i]*(.48*smoothstep(.73,.96,d)+.8*exp(-dot(q-vec2(-.39,.52),q-vec2(-.39,.52))*44.));
          }
        }
      }
      vec4 col=texture2D(flower,source);
      if(col.a<.002)discard;
      float floorFade=1.-smoothstep(base*.66,base,1.-uv.y);
      // The printed part of the portrait PET sheet is translucent. Feather
      // the background there without cutting a rectangle around the book.
      float quiet=smoothstep(.15,.31,screen.x)*(1.-smoothstep(.65,.88,screen.x))
                  *smoothstep(.075,.16,1.-screen.y);
      gl_FragColor=vec4(min(vec3(1.),col.rgb/col.a+glint),col.a*floorFade*fade*(1.-.91*book*quiet));
    }`;

  let rig=null, frame=null;
  function createPanels(T,geometry,low,sky,unit){
    function panel(kind,seed,parent) {
      const k=kind*3+seed;
      if(!geometry[k]) geometry[k]=surface(T,kind,seed,low);
      const u={sky:{value:sky},size:{value:unit},kind:{value:kind},
        voice:{value:new T.Vector4()},drift:{value:new T.Vector3()},airLight:{value:new T.Vector4()}};
      for(const name of ['opacity','open','phase','wind','impulse','warmth','rose','luminance','word','beam','blaze','reading'])u[name]={value:0};
      const m=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:glass,side:T.DoubleSide,
        transparent:true,depthWrite:false,depthTest:false,extensions:{derivatives:true}});
      const mesh=new T.Mesh(geometry[k],m);
      mesh.frustumCulled=false;
      parent.add(mesh);
      return mesh;
    }
    return panel;
  }
  function bloom(panel,flower,head,petals,foliage){
    for(let k=0;k<3;k++)for(let i=0;i<3;i++){
      const p=panel(k,i,head);
      p.rotation.y=tau*i/3+(k===1?pi/3:0);
      petals.push(p);
    }
    for(let i=0;i<4;i++) foliage.push(panel(i?4:3,0,flower));
  }
  window.__hueRouteIris=function(T,low,sky,unit,flower){
    const panel=createPanels(T,[],low,sky,unit);
    const head=new T.Group(),petals=[],foliage=[];
    flower.add(head);
    bloom(panel,flower,head,petals,foliage);
    return {head,petals,foliage,panel};
  };
  function build(T,scene,canvas,low) {
    const sky=new T.CanvasTexture(canvas);
    sky.minFilter=T.LinearFilter;
    sky.generateMipmaps=false;
    const stage=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,50);
    camera.position.z=12;
    const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
    const geometry=[], petals=[], drifting=[], foliage=[], branches=[];
    const flower=new T.Group(), head=new T.Group();
    stage.add(flower);
    flower.add(head);
    const unit=new T.Vector2();
    const panel=createPanels(T,geometry,low,sky,unit);
    bloom(panel,flower,head,petals,foliage);
    for(let i=2;i<(low?9:15);i++){
      const p=panel(0,i%3,stage);
      // Free petals balance around the blade, not the hinge at the stem.
      p.geometry.computeBoundingBox();
      p.userData.center=p.geometry.boundingBox.getCenter(new T.Vector3());
      drifting.push(p);
    }

    // One rising vine with tapered thorns. It grows by exposing successive
    // cross sections, so a seek never leaves floating tips behind.
    function path(q) {
      const r=.077+.108*Math.pow(sin(pi*q),2);
      return new T.Vector3(r*sin(q*16-.8),-1.8+q*1.80,r*cos(q*16-.8));
    }
    const ruby=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{glow:{value:0}},
      vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 n;uniform float glow;void main(){vec3 N=normalize(n);float r=abs(N.z);
      gl_FragColor=vec4(mix(vec3(.64,.08,.31),vec3(1.,.91,.90),r*r)+.44*pow(max(0.,N.y),7.),.83*glow);}`});
    const vine=new T.CatmullRomCurve3(Array.from({length:60},(_,i)=>path(i/59)));
    const twig=new T.Mesh(new T.TubeGeometry(vine,98,.018,8,false),ruby);
    flower.add(twig);
    // Grow each tapered tip from the vine's arc length, anchored at its root.
    const barb=new T.ConeGeometry(.037,.21,9);
    barb.translate(0,.097,0);
    for(let i=0;i<11;i++){
      const q=(i+.4)/11, thorn=new T.Mesh(barb,ruby);
      const origin=vine.getPointAt(q);
      const dir=new T.Vector3(origin.x,0,origin.z).normalize();
      dir.y=.62;
      dir.normalize();
      thorn.position.copy(origin);
      thorn.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
      flower.add(thorn);
      branches.push(thorn);
    }
    const output=new T.ShaderMaterial({
      uniforms:{flower:{value:target.texture},fade:{value:0},base:{value:.95},book:{value:0},
        drops:{value:Array.from({length:9},()=>new T.Vector4())},weights:{value:new Float32Array(9)},fit:{value:new T.Vector4(1,1,0,0)}},
      transparent:true,depthWrite:false,depthTest:true,
      vertexShader:`varying vec2 screen;
      void main(){screen=uv;gl_Position=vec4(position.xy,.999998,1.);}`,fragmentShader:lensShader
    });
    const layer=new T.Mesh(new T.PlaneGeometry(2,2),output);
    layer.name='hue-iris-crystal';
    layer.frustumCulled=false;
    layer.renderOrder=-10000;
    scene.add(layer);
    return {flower,head,petals,foliage,drifting,sky,stage,camera,target,unit,layer,output,twig,branches,
      current:null,center:0,last:0,inverseHead:new T.Quaternion(),offset:new T.Vector3()};
  }

  function arrange(r,q,w,h,portrait,solo) {
    const {t,clock,hit,word,call,thorn,garden,sink,motion,unfurl,flutter,river,vanish,dawn,memory}=q;
    const air=1-q.silent, breeze=clock*.21;
    const near=span(t,90,102,118,132)+span(t,213,224,246,265);
    // Free the space previously reserved for floating lyrics. A long ease
    // finishes before the next sung line. CD and PET keep their framing.
    const space=q.space*motion;
    const x=portrait ? mix(.26,.5,solo) : mix(.77,.595-.095*space,solo);
    const phone=window.__hueCinemaFX.portraitFrame();
    const y=portrait ? mix(.211,.322+.081*space+.057*phone.solo-.045*phone.caption,solo) : mix(.312,.426+.023*space,solo);
    const size=portrait ? mix(.229,.345+.067*phone.solo,solo)*w : Math.min(w*.193,h*mix(.17,.27,solo));
    const bow=span(t,201.8,209.2,215,224.7);
    const fallAway=span(t,323.8,333.5,335.2,343);
    r.flower.position.set(w*(x+.029*sin(breeze*.43)-.024*motion*bow),
      h*(.5-y+.012*cos(breeze*.55)-motion*(.058*fallAway+.026*bow)),0);
    const scale=size*(.91+.094*near+.055*garden-.075*river-.076*span(t,42.68,52.28,61,67)
      +motion*(.015*q.calm*sin((clock-265)*1.1)+.013*q.radiance)
      -motion*(.12*vanish+.17*fallAway));
    r.flower.scale.setScalar(scale);
    r.flower.rotation.z=.075+.081*sin(breeze*.67)-.115*span(t,52,60,72,82)+motion*(.14*bow-.15*fallAway);
    const turn=-.12+.24*sin(breeze*.42)+motion*(.39*span(t,113.72,123,151,164)-.52*span(t,234.94,246,267,281));
    r.head.rotation.set(.265+.048*sin(breeze)+.12*span(t,52,60,72,83)+motion*(.27*bow+.42*fallAway),
      turn-.20*motion*vanish,.032*sin(breeze*.48),'ZXY');
    r.inverseHead.copy(r.flower.quaternion).multiply(r.head.quaternion).conjugate();
    const wind=motion*air*(.28+.56*call+.41*river+.26*garden)*(1-.76*q.calm);
    const reading=!portrait && !window.__isHueSmartTV && document.body.classList.contains('music-mode');
    function shade(p,alpha,open,group,i,free=0,depth=1) {
      const u=p.material.uniforms;
      p.visible=alpha>.003;
      if(!p.visible)return;
      u.opacity.value=clamp(alpha);
      u.open.value=open;
      u.phase.value=clock*.69+group*.65+i*2.09;
      // The beat still travels along the veins. Once a petal comes loose,
      // only the air moves it, including when scrubbing backwards.
      u.wind.value=wind*(1-.8*free);
      u.reading.value=reading?free*(1-q.space):0;
      const answer=q.accent===i ? word : 0;
      u.impulse.value=(1-free)*(1-.78*q.calm)*(flutter*(.7+.32*cos(i*2.1+breeze))-.44*hit+answer*1.18);
      u.warmth.value=q.warm+.33*q.gather;
      u.rose.value=thorn+.8*q.rose;
      u.luminance.value=.6*hit+.52*word;
      u.word.value=word*(1.4+.6*call)+1.82*answer;
      const vocal=motion*(1.04+.45*call+.24*word)+.8*answer;
      u.voice.value.set(q.voice[0],q.voice[1]*vocal,q.voice[2],q.voice[3]*vocal);
      u.beam.value=q.travel[i];
      u.blaze.value=motion*Math.min(1.6,1.39*q.power[i]);
      // Different harmonic events light different folds. Distance softens
      // the detached petals without moving their centers with the beat.
      const sun=q.glassWind*.82+river*(1-.86*q.calm)*.66+.34*q.gather;
      u.airLight.value.set(free*sun, (1-free)*(q.lift+.66*q.gather+.41*garden+.68*q.radiance),
        free*(1-depth)*.5,q.silent);
      const shift=.07*(i-1)+.035*group;
      const fade=Math.max(vanish,sink);
      u.drift.value.set(fade*(1.36+shift),sink,dawn+.4*memory);
    }
    const base=(.76+.23*solo)*q.veil;
    for(let n=0;n<9;n++){
      const p=r.petals[n],i=n%3,kind=Math.floor(n/3);
      const axis=tau*i/3+(kind===1?pi/3:0);
      p.rotation.set(0,axis,0);
      p.position.set(0,0,0);
      p.scale.setScalar(1);
      p.renderOrder=12+cos(axis-.12)*(kind===0?7:4)+(kind===2?2:0);
      const fold=span(t,202.8+i*.62,211.5+i*.4,215.4+i*.56,223.3+i*.3);
      let open=clamp(unfurl-.21*fold+.038*wind*sin(breeze+i)+(.033*flutter-.034*hit)*(1-.82*q.calm)+
        .044*word+.071*sin(i*2+kind)*span(t,22.1,23,31,44));
      let alpha=base*(1-.45*vanish-.39*sink), detached=0;
      // Follow the actual fall from hinge to release. World gravity is
      // transformed back into the bud's space, preserving its starting tilt.
      if(kind===0 && i<2){
        const at=i===0?113.72:234.94, age=t-at;
        const regrow=i===0?148:310;
        if(age>=0 && t<regrow+11){
          const bud=rise(t,regrow,regrow+11);
          if(t>=regrow){
            p.scale.setScalar(.18+.82*bud);
            alpha*=bud;
            open*=.37+.63*bud;
          }else{
            const u=clamp(age/(i===0?14:15)), swing=rise(age,0,1.7);
            const free=rise(age,.65,4.8), release=rise(u,.04,.98);
            detached=rise(age,0,1.1);
            open=mix(open,.96+.018*motion*sin(6*u+i),detached);
            const side=i===0?1:-1;
            const dx=side*(portrait? .245:.218)*sin(pi*u)*(.42+.58*free)
              +.038*free*sin(10*u+i)*sin(pi*u);
            const dy=.035*free+.43*(u*u*(2-u))+.014*sin(13*u)*free;
            p.position.set(dx*w/scale,-dy*h/scale,.24*free).applyQuaternion(r.inverseHead).multiplyScalar(motion);
            p.rotateX(motion*(.24*swing+.59*release+.10*sin(9*u)*free));
            p.rotateZ(motion*side*(.13*swing+1.48*release+.16*sin(8*u)*free));
            p.rotateY(motion*(2.69*release+.085*free*sin(7*u)));
            p.scale.setScalar(1-.49*rise(u,.045,.77)*motion);
            alpha*=1-rise(u,.59,1);
          }
        }
      }
      shade(p,alpha,open,kind,i,detached);
    }
    for(let i=0;i<4;i++){
      const p=r.foliage[i];
      p.renderOrder=-1;
      p.rotation.z=i===0?0:i===1? .39:i===2?-.32:-.14;
      p.rotation.y=i===0?0:i===1? .72:i===2?-1.2:2.4;
      p.position.set(1.75*Math.sin(-p.rotation.z),-.12*i,-.04);
      shade(p,base*(i? .86:.84)*(1-.65*vanish-.75*sink),1,4,i);
      p.material.uniforms.wind.value*=.16;
      p.material.uniforms.impulse.value=0;
    }
    const growth=rise(t,163.94,173.96);
    r.twig.visible=thorn>.001;
    r.twig.material.uniforms.glow.value=thorn;
    const tube=r.twig.geometry, rings=tube.parameters.tubularSegments;
    tube.setDrawRange(0,(tube.index.count/rings)*Math.ceil(growth*rings));
    r.branches.forEach((p,i)=>{const k=rise(growth,(i+.4)/11,(i+1)/11);p.visible=thorn>.001&&k>0;p.scale.setScalar(k);});
    // A single fall departs at the first turn, then the second turn releases
    // a stream. The path slows during the break before the bass returns.
    const flow=clock-7.9*rise(clock,262,279);
    // Ease the stream clock to a stop before drawing petals in. Their
    // wrapped flight coordinate must never restart during the gathering.
    const coast=clamp((flow-302.1)/4);
    const stream=Math.min(flow,306.1)-2*coast*coast;
    const pull=rise(t,312,326.04),burial=rise(t,326.04,333.8);
    for(let index=0;index<r.drifting.length;index++){
      const p=r.drifting[index],i=index+2, seed=i*13.733;
      const interval=span(t,132+i*.52,139+i*.53,150,163)*.58;
      const alpha=(Math.max(interval,span(t,239+i*1.05,248+i,326,333)))*motion;
      const cycle=(stream*(.049+.013*sin(seed))+i*.618)%1;
      const z=cos(seed+flow*.17);
      const sail=seed+flow*(.16+.046*sin(seed));
      const u=mix(1.2-1.4*cycle,r.flower.position.x/w+.082*cos(seed+flow*.13),pull);
      const v=mix(.26+.126*sin(5*cycle+seed+flow*.09)+.09*cycle+.035*q.glassWind*sin(flow*.44+cycle*3),
        .5-r.flower.position.y/h+.052*sin(seed+flow*.13),pull)+.19*burial;
      p.rotation.set(.98+.47*sin(sail)+.14*cos(seed+flow*.31),
        seed+.38*cos(sail*.93)+.19*sin(flow*.29+seed),
        seed+.31*sin(sail*1.28)+.16*cos(flow*.33+seed));
      const width=Math.min(w,h)*(.104+.058*z)*(1-.31*pull);
      p.scale.setScalar(width);
      r.offset.copy(p.userData.center).applyQuaternion(p.quaternion);
      p.position.set(w*u,h*(.5-v),z).addScaledVector(r.offset,-width);
      p.renderOrder=i%2?21:1;
      shade(p,alpha*(.56+.25*z)*mix(span(cycle,0,.11,.88,1),1,pull),1,0,i%3,1,z);
    }
  }
  window.__irisGlassFrame=function(canvas,state,lenses) {
    if(canvas.id!=='huePrismVisual'||canvas.width<100)return;
    frame={canvas,state,lenses};
  };
  window.__hueFXFactories['02']=function(T,scene,mobile,renderer,prelink){
    if(!rig){
      rig=build(T,scene,document.getElementById('huePrismVisual'),mobile);
      rig.layer.visible=false;
    }
    prelink(rig.stage,rig.camera,[rig.stage],rig.target);
  };
  window.__irisCue=cueAt;
  window.__syncHueIrisScene=function(T,scene,renderer,selected,opacity,mobile) {
    if(!selected||opacity<=.001||!frame) {
      if(rig) {
        rig.layer.visible=false;
        if(!selected && rig.current) {
          rig.target.dispose();
          rig.sky.dispose();
          rig.current=null;
        }
      }
      return;
    }
    const {canvas,state:q,lenses}=frame;
    if(!rig)rig=build(T,scene,canvas,mobile);
    const r=rig, out=r.output.uniforms;
    r.layer.visible=true;
    out.fade.value=opacity;
    const aspect=canvas.width/canvas.height;
    const portrait=aspect<1;
    const pure=document.body.classList.contains('hue-prism-only')?1:0;
    const book=portrait && !pure && document.body.classList.contains('music-mode') && window.__mobileMusicView==='pet'?1:0;
    if(frame===r.current)return;
    const time=performance.now();
    const k=1-Math.exp(-Math.max(0,time-r.last)/235);
    r.last=time;
    out.book.value=mix(out.book.value,book,k);
    r.current=frame;
    r.center=mix(r.center,pure,k);
    const cap=window.__isHueSmartTV?860:mobile?1120:1580;
    const factor=Math.min(cap/Math.max(canvas.width,canvas.height),2.34);
    const w=Math.round(canvas.width*factor),h=Math.round(canvas.height*factor);
    r.target.setSize(w,h);
    r.unit.set(w,h);
    r.camera.right=w;r.camera.top=h/2;r.camera.bottom=-h/2;r.camera.left=0;
    r.camera.position.z=2*h;r.camera.far=h*5;
    r.camera.updateProjectionMatrix();
    r.sky.needsUpdate=true;
    arrange(r,q,w,h,portrait,r.center);
    const rect=canvas.getBoundingClientRect();
    out.fit.value.set(innerWidth/rect.width,innerHeight/rect.height,-rect.left/rect.width,1-(innerHeight-rect.top)/rect.height);
    out.base.value=mix(portrait? .64:.72,portrait? .59+.111*q.space*q.motion:.88,r.center);
    out.weights.value.fill(0);
    for(let i=0;i<Math.min(9,lenses.length);i++) {
      const [x,y,radius,stretch,gain]=lenses[i];
      out.drops.value[i].set(x/canvas.width,1-y/canvas.height,radius/canvas.width,radius*stretch/canvas.height);
      out.weights.value[i]=gain;
    }
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    const color=renderer.getClearColor(new T.Color()),auto=renderer.autoClear;
    try {
      renderer.setRenderTarget(r.target);
      renderer.setClearColor(0,0);
      renderer.autoClear=true;
      renderer.render(r.stage,r.camera);
    } finally {
      renderer.autoClear=auto;
      renderer.setClearColor(color,alpha);
      renderer.setRenderTarget(previous);
    }
  };
})();

