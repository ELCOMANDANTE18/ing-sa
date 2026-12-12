package com.isa.kanban.domain;

import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

public class BoardColumnTestSamples {

    private static final Random random = new Random();
    private static final AtomicLong longCount = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));
    private static final AtomicInteger intCount = new AtomicInteger(random.nextInt() + (2 * Short.MAX_VALUE));

    public static BoardColumn getBoardColumnSample1() {
        return new BoardColumn().id(1L).name("name1").position(1).wipLimit(1);
    }

    public static BoardColumn getBoardColumnSample2() {
        return new BoardColumn().id(2L).name("name2").position(2).wipLimit(2);
    }

    public static BoardColumn getBoardColumnRandomSampleGenerator() {
        return new BoardColumn()
            .id(longCount.incrementAndGet())
            .name(UUID.randomUUID().toString())
            .position(intCount.incrementAndGet())
            .wipLimit(intCount.incrementAndGet());
    }
}
